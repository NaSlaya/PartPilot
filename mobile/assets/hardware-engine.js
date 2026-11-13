(function () {
  "use strict";

  const DB = window.PARTPILOT_HARDWARE_DB;

  if (!DB) {
    console.error("PartPilot hardware database was not loaded.");
    return;
  }

  const normalise = value =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  function findHardware(model, list) {
    const input = String(model || "").trim().toLowerCase();
    const normalisedInput = normalise(input);

    if (!normalisedInput || normalisedInput.length < 5) {
      return null;
    }

    // Prefer an exact match after normalisation.
    const exact = list.find(item =>
      normalise(item.name) === normalisedInput
    );

    if (exact) return exact;

    // Allow shortened model names, but require token boundaries.
    const escaped = input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const boundaryPattern = new RegExp(
      "(^|[^a-z0-9])" + escaped + "($|[^a-z0-9])",
      "i"
    );

    const matches = list.filter(item =>
      boundaryPattern.test(item.name)
    );

    if (matches.length === 1) return matches[0];

    // Prefer the closest model-name match if multiple results exist.
    if (matches.length > 1) {
      matches.sort((a, b) =>
        normalise(a.name).length - normalise(b.name).length
      );
      return matches[0];
    }

    // Support inputs that include the manufacturer and extra details.
    const contained = list.filter(item =>
      normalisedInput.includes(normalise(item.name))
    );

    return contained.length === 1 ? contained[0] : null;
  }

  function priorityScore(current, best) {
    if (!current || !best || best.score <= current.score) {
      return 1;
    }

    const improvement =
      (best.score - current.score) / best.score;

    return Math.max(
      1,
      Math.min(10, Math.round(improvement * 12))
    );
  }

  function recommendationOptions(
    current,
    candidates,
    score,
    compatibility
  ) {
    if (!current || !Array.isArray(candidates)) {
      return [];
    }

    const upgrades = candidates
      .filter(item =>
        item &&
        Number.isFinite(Number(item.score)) &&
        Number(item.score) > Number(current.score)
      )
      .sort((a, b) => a.score - b.score);

    if (!upgrades.length) return [];

    const fastest = upgrades[upgrades.length - 1];

    // Choose the smallest upgrade that provides at least
    // approximately 20% more catalogue performance.
    const balancedTarget = current.score * 1.2;

    const sameBrandUpgrades = upgrades.filter(
      item => item.brand === current.brand
    );

    const balancedPool = sameBrandUpgrades.length
      ? sameBrandUpgrades
      : upgrades;

    const balanced =
      balancedPool.find(item => item.score >= balancedTarget) ||
      balancedPool[0];

    // Choose an intermediate option where possible.
    const middleCandidates = upgrades.filter(item =>
      item.score > balanced.score &&
      item.score < fastest.score
    );

    const budgetOption = upgrades[0];

    const selected = [];

    function add(item, role, reason) {
      if (!item) return;

      if (selected.some(option => option.model === item.name)) {
        return;
      }

      selected.push({
        model: item.name,
        role,
        score,
        performanceScore: item.score,
        powerDraw: item.tdp || null,
        reason,
        compatibility
      });
    }

    add(
      fastest,
      "maximum_performance",
      "Highest estimated performance upgrade in the compatible local catalogue. Check power, cooling and physical clearance."
    );

    add(
      balanced,
      "best_value",
      "Balanced upgrade selected using the local performance catalogue. This is not a verified price comparison."
    );

    add(
      budgetOption,
      "budget_option",
      "Lowest-tier compatible performance upgrade in the local catalogue. Compare current retailer pricing before choosing."
    );

    return selected;
  }

  function parseCapacity(value) {
    const match = String(value || "").match(/(\d+)\s*gb/i);
    return match ? Number(match[1]) : null;
  }

  function parseWatts(value) {
    const match = String(value || "").match(/(\d{3,4})\s*w/i);
    return match ? Number(match[1]) : null;
  }

  function chooseThree(items, currentName, scoreOf) {
    const filtered = (items || []).filter(item =>
      item && item.name &&
      normalise(item.name) !== normalise(currentName)
    );
    if (!filtered.length) return [];

    const ranked = filtered.map((item, index) => ({
      item,
      score: Number(scoreOf(item, index)) || index + 1
    })).sort((a, b) => a.score - b.score);

    const budget = ranked[0];
    const maximum = ranked[ranked.length - 1];
    const middle = ranked[Math.floor((ranked.length - 1) / 2)];
    const chosen = [];
    [maximum, middle, budget].forEach(entry => {
      if (entry && !chosen.some(x => normalise(x.item.name) === normalise(entry.item.name))) {
        chosen.push(entry);
      }
    });
    return chosen;
  }

  function genericRecommendations(build, requestedNames, result) {
    const parts = Array.isArray(window.PARTPILOT_PARTS)
      ? window.PARTPILOT_PARTS
      : [];
    const cpu = findHardware(build.cpu, DB.cpus || []);
    const motherboard = parts.find(p =>
      p.type === "motherboard" &&
      normalise(p.name) === normalise(build.motherboard)
    ) || parts.find(p =>
      p.type === "motherboard" &&
      String(build.motherboard || "").trim().length >= 5 &&
      normalise(p.name).includes(normalise(build.motherboard))
    );
    const ramText = String(build.ram || "");
    const ramType = (ramText.match(/ddr\s*([45])/i) || [])[1];
    const ramCapacity = parseCapacity(ramText);
    const gpu = parts.find(p =>
      p.type === "gpu" && normalise(p.name) === normalise(build.gpu)
    ) || parts.find(p =>
      p.type === "gpu" && build.gpu &&
      normalise(p.name).includes(normalise(build.gpu))
    );
    const currentWatts = parseWatts(build.psu);
    const minPsu = gpu && Number(gpu.minPsu) || 0;

    const configs = [
      {
        key: "motherboard",
        label: "Motherboard",
        current: build.motherboard,
        candidates: () => parts.filter(p =>
          p.type === "motherboard" &&
          (!cpu || p.socket === cpu.socket) &&
          (!ramType || !p.ram || p.ram.includes("DDR" + ramType))
        ),
        score: (p, i) => {
          const chipset = String(p.name).match(/\b(X|Z|B)(\d{3,4})\b/i);
          return chipset ? Number(chipset[2]) : i + 1;
        },
        compatibility: "Socket and memory generation are filtered where identifiable. Exact CPU BIOS support, board revision and expansion details still require manufacturer verification."
      },
      {
        key: "ram",
        label: "RAM",
        current: build.ram,
        candidates: () => parts.filter(p => {
          if (p.type !== "ram") return false;
          const type = (String(p.name).match(/ddr\s*([45])/i) || [])[1];
          const capacity = parseCapacity(p.name);
          return (!ramType || type === ramType) &&
            (!ramCapacity || (capacity && capacity > ramCapacity));
        }),
        score: p => parseCapacity(p.name) || 0,
        compatibility: "Filtered by DDR generation and higher capacity when those details are identifiable. Confirm motherboard maximum capacity, DIMM slots, kit layout and supported speeds."
      },
      {
        key: "storage",
        label: "Storage",
        current: build.storage,
        candidates: () => {
          const text = String(build.storage || "").toLowerCase();
          const interfaceType = /nvme|m\.2|pcie/.test(text) ? "nvme" :
            /sata/.test(text) ? "sata" : "";
          return parts.filter(p => {
            if (p.type !== "storage") return false;
            const name = p.name.toLowerCase();
            if (interfaceType === "nvme") return /nvme|m\.2/.test(name);
            if (interfaceType === "sata") return /sata/.test(name);
            return true;
          });
        },
        score: (p, i) => {
          const n = p.name.toLowerCase();
          const capacity = parseCapacity(n) || 0;
          const tier = /990 pro|sn850x/.test(n) ? 30 :
            /p3 plus/.test(n) ? 20 : /nv2/.test(n) ? 10 : 0;
          return capacity + tier + i / 100;
        },
        compatibility: "Interface is filtered when identifiable. Confirm available M.2/SATA ports, drive dimensions, PCIe generation and heatsink clearance."
      },
      {
        key: "psu",
        label: "Power supply",
        current: build.psu,
        candidates: () => parts.filter(p =>
          p.type === "psu" &&
          Number(p.watts || 0) > (currentWatts || 0) &&
          Number(p.watts || 0) >= minPsu
        ),
        score: p => Number(p.watts || 0),
        compatibility: "Wattage is filtered against the current GPU's listed minimum where available. Verify connector type, transient headroom, PSU quality and the complete system power requirement."
      },
      {
        key: "cooler",
        label: "Cooler",
        current: build.cooler,
        candidates: () => parts.filter(p => p.type === "cooler"),
        score: (p, i) => i + 1,
        compatibility: "Cooler recommendations are catalogue suggestions only. Confirm CPU socket mounting, cooler height, RAM clearance and radiator support."
      },
      {
        key: "case",
        label: "Case",
        current: build.case,
        candidates: () => parts.filter(p => p.type === "case"),
        score: (p, i) => i + 1,
        compatibility: "Case recommendations are catalogue suggestions only. Confirm motherboard form factor, GPU length, CPU cooler height, radiator support and airflow."
      }
    ];

    configs.forEach(config => {
      if (!requestedNames.includes(config.key)) return;
      const current = String(config.current || "").trim();
      if (!current) return;
      const candidates = config.candidates();
      const chosen = chooseThree(candidates, current, config.score);
      if (!chosen.length) {
        result.compatibilityWarnings.push(
          "No higher-capacity or matching " + config.label.toLowerCase() +
          " options were found from the local catalogue. Check the exact model and specifications."
        );
        return;
      }

      const roles = ["maximum_performance", "best_value", "budget_option"];
      const options = chosen.map((entry, index) => ({
        model: entry.item.name,
        role: roles[index],
        performanceScore: entry.score,
        score: 1,
        reason: config.label + " option selected from the local catalogue. It is not a verified price or benchmark ranking.",
        compatibility: config.compatibility
      }));

      result.componentsAnalysed++;
      result.componentRecommendations.push({
        component: config.label,
        currentModel: current,
        options
      });
    });
  }

  function analyse(build, requested) {
    build = build || {};
    requested = requested || ["CPU", "GPU"];

    const requestedNames = requested.map(item =>
      String(item).toLowerCase()
    );

    const result = {
      source: "PartPilot offline hardware database",
      databaseVersion: DB.version,
      componentsAnalysed: 0,
      componentsRequested: requested.length,
      possibleBottlenecks: [],
      componentRecommendations: [],
      recommendedUpgrades: [],
      compatibilityWarnings: [],
      unknownComponents: []
    };

    const cpuName = String(build.cpu || "").trim();
    const gpuName = String(build.gpu || "").trim();

    const cpu = findHardware(cpuName, DB.cpus || []);
    const gpu = findHardware(gpuName, DB.gpus || []);

    // CPU identification and recommendations.
    if (cpuName && !cpu) {
      result.unknownComponents.push({
        component: "CPU",
        model: cpuName,
        message: "This processor is not yet in the local hardware database."
      });
    }

    if (gpuName && !gpu) {
      result.unknownComponents.push({
        component: "GPU",
        model: gpuName,
        message: "This graphics card is not yet in the local hardware database."
      });
    }

    if (requestedNames.includes("cpu") && cpu) {
      result.componentsAnalysed++;

      const candidates = (DB.cpus || []).filter(item =>
        item.socket === cpu.socket
      );

      if (candidates.length) {
        const best = candidates.reduce((a, b) =>
          a.score > b.score ? a : b
        );

        const score = priorityScore(cpu, best);

        if (score >= 3) {
          result.possibleBottlenecks.push({
            component: "CPU",
            severity: score >= 7 ? "High" : "Moderate",
            priorityScore: score,
            reason:
              cpu.name +
              " is below the highest performance tier in the " +
              cpu.socket +
              " processor catalogue.",
            upgrade:
              "Consider a compatible " +
              cpu.socket +
              " processor."
          });
        }

        const options = recommendationOptions(
          cpu,
          candidates,
          score,
          "Same CPU socket: " +
            cpu.socket +
            ". Check exact motherboard BIOS and CPU support before purchasing."
        );

        if (options.length) {
          result.componentRecommendations.push({
            component: "CPU",
            currentModel: cpu.name,
            options
          });
        }
      }

      if (cpu.socket === "AM4") {
        result.compatibilityWarnings.push(
          "AM4 upgrades require a compatible AM4 motherboard. Check the exact motherboard CPU support list and BIOS version."
        );
      } else if (cpu.socket === "AM5") {
        result.compatibilityWarnings.push(
          "AM5 upgrades require a compatible AM5 motherboard and supported BIOS. Check the board manufacturer's CPU support list."
        );
      } else if (
        cpu.socket === "LGA1700" ||
        cpu.socket === "LGA1200" ||
        cpu.socket === "LGA1851"
      ) {
        result.compatibilityWarnings.push(
          cpu.socket +
          " processor support depends on motherboard chipset and BIOS. Check the exact motherboard manufacturer's CPU support list."
        );
      }
    }

    // GPU identification and recommendations.
    if (requestedNames.includes("gpu") && gpu) {
      result.componentsAnalysed++;

      const candidates = DB.gpus || [];

      if (candidates.length) {
        const best = candidates.reduce((a, b) =>
          a.score > b.score ? a : b
        );

        const score = priorityScore(gpu, best);

        if (score >= 3) {
          result.possibleBottlenecks.push({
            component: "GPU",
            severity: score >= 7 ? "High" : "Moderate",
            priorityScore: score,
            reason:
              gpu.name +
              " is below the highest performance tier in the local graphics card catalogue.",
            upgrade:
              "Consider a newer graphics card after checking PSU capacity and case clearance."
          });
        }

        const options = recommendationOptions(
          gpu,
          candidates,
          score,
          "PCIe graphics cards generally use PCIe x16 slots. Check PSU capacity, power connectors, case clearance and motherboard compatibility."
        );

        if (options.length) {
          result.componentRecommendations.push({
            component: "GPU",
            currentModel: gpu.name,
            options
          });
        }

        // Warn about the power requirements of recommended GPUs.
        const psuText = String(build.psu || "");
        const psuMatch = psuText.match(/(\d{3,4})\s*w/i);

        if (psuMatch) {
          const watts = Number(psuMatch[1]);

          const highPowerOptions = options.filter(option =>
            option.powerDraw &&
            watts < option.powerDraw * 1.8
          );

          if (highPowerOptions.length) {
            result.compatibilityWarnings.push(
              "Your listed PSU is approximately " +
              watts +
              "W. Some recommended GPUs may require a higher-capacity PSU. Check each manufacturer's recommended PSU wattage and connector requirements."
            );
          }
        }
      }
    }

    genericRecommendations(build, requestedNames, result);

    // Missing or unidentified hardware warnings.
    if (requestedNames.includes("cpu") && !cpu) {
      result.compatibilityWarnings.push(
        cpuName
          ? "CPU upgrade recommendations were withheld because the current processor and socket could not be identified."
          : "Enter your current CPU model to receive socket-compatible processor upgrades."
      );
    }

    if (requestedNames.includes("gpu") && !gpu) {
      result.compatibilityWarnings.push(
        gpuName
          ? "GPU upgrade recommendations were withheld because the current graphics card could not be identified."
          : "Enter your current GPU model to receive graphics card upgrades."
      );
    }

    if (!result.componentRecommendations.length) {
      result.compatibilityWarnings.push(
        "No verified upgrade options were found for the selected components in the current local database."
      );
    }

    return result;
  }

  window.PartPilotEngine = {
    analyse,
    findHardware,
    database: DB
  };
})();
