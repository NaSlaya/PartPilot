import React, { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from "react-native";
export function FinderLoading({ready,onDone}:{ready:boolean;onDone:()=>void}) {
  const entry=useRef(new Animated.Value(0)).current;
  const orbit=useRef(new Animated.Value(0)).current;
  const fade=useRef(new Animated.Value(1)).current;
  const [motion,setMotion]=useState<boolean|null>(null);
  const [minimumDone,setMinimumDone]=useState(false);
  const done=useRef(onDone);
  useEffect(()=>{done.current=onDone;},[onDone]);
  useEffect(()=>{
    let active=true;
    AccessibilityInfo.isReduceMotionEnabled().then(value=>{if(active)setMotion(!value);}).catch(()=>{if(active)setMotion(false);});
    const sub=AccessibilityInfo.addEventListener("reduceMotionChanged",value=>setMotion(!value));
    return()=>{active=false;sub.remove();};
  },[]);
  useEffect(()=>{
    if(motion===null)return;
    entry.setValue(motion?0:1);orbit.setValue(0);
    if(!motion){setMinimumDone(true);return;}
    let active=true;
    const intro=Animated.timing(entry,{toValue:1,duration:540,easing:Easing.out(Easing.cubic),useNativeDriver:true,isInteraction:false});
    const circle=Animated.loop(Animated.timing(orbit,{toValue:1,duration:1550,easing:Easing.linear,useNativeDriver:true,isInteraction:false}));
    intro.start(({finished})=>{if(active&&finished)circle.start();});
    const timer=setTimeout(()=>setMinimumDone(true),2100);
    return()=>{active=false;clearTimeout(timer);intro.stop();circle.stop();};
  },[motion,entry,orbit]);
  useEffect(()=>{
    if(!ready||!minimumDone||motion===null)return;
    if(!motion){done.current();return;}
    const finish=Animated.timing(fade,{toValue:0,duration:220,easing:Easing.out(Easing.cubic),useNativeDriver:true,isInteraction:false});
    finish.start(({finished})=>{if(finished)done.current();});
    return()=>finish.stop();
  },[ready,minimumDone,motion,fade]);
  const x=Animated.add(entry.interpolate({inputRange:[0,1],outputRange:[-260,0]}),orbit.interpolate({inputRange:[0,.125,.25,.375,.5,.625,.75,.875,1],outputRange:[22,15.56,0,-15.56,-22,-15.56,0,15.56,22]}));
  const y=orbit.interpolate({inputRange:[0,.125,.25,.375,.5,.625,.75,.875,1],outputRange:[0,12.73,18,12.73,0,-12.73,-18,-12.73,0]});
  return <Animated.View style={[styles.cover,{opacity:fade}]} accessibilityRole="progressbar" accessibilityLabel="Opening PartFinder">
    <View style={styles.stage} accessible={false}>
      <View style={styles.base}/>
      <View style={styles.monitor}><View style={styles.screen}><View style={styles.screenLine}/><View style={[styles.screenLine,{width:52,opacity:.4}]}/><View style={[styles.screenLine,{width:75,opacity:.65}]}/></View></View>
      <View style={styles.stand}/><View style={styles.foot}/>
      <View style={styles.tower}><View style={styles.fan}><View style={styles.fanDot}/></View><View style={styles.fan}/><View style={styles.power}/></View>
      <Animated.View style={[styles.magnifier,{transform:[{translateX:x},{translateY:y}],opacity:motion===null?0:1}]}>
        <View style={styles.handle}/><View style={styles.lens}><View style={styles.reflection}/><View style={styles.innerLens}/></View>
      </Animated.View>
    </View>
    <Text style={styles.brand}>Part<Text style={styles.accent}>Finder</Text></Text>
    <Text style={styles.caption}>Finding the right parts.</Text>
  </Animated.View>;
}
const styles=StyleSheet.create({
 cover:{position:"absolute",top:0,right:0,bottom:0,left:0,zIndex:999,backgroundColor:"#0c1114",alignItems:"center",justifyContent:"center",overflow:"hidden"},
 stage:{width:252,height:180,marginBottom:21},
 base:{position:"absolute",left:13,right:13,bottom:22,height:1,backgroundColor:"#2c4540"},
 monitor:{position:"absolute",left:26,top:28,width:139,height:89,borderWidth:2,borderColor:"#b3c9c5",borderRadius:9,padding:6,backgroundColor:"#162325"},
 screen:{flex:1,borderRadius:4,backgroundColor:"#263e37",padding:14,justifyContent:"center",gap:8},
 screenLine:{width:85,height:3,borderRadius:2,backgroundColor:"#9df8da",opacity:.9},
 stand:{position:"absolute",left:92,top:117,width:6,height:23,backgroundColor:"#b3c9c5",borderRadius:2},
 foot:{position:"absolute",left:69,top:138,width:52,height:4,backgroundColor:"#b3c9c5",borderRadius:3},
 tower:{position:"absolute",left:178,top:24,width:45,height:119,borderWidth:2,borderColor:"#819b98",borderRadius:8,backgroundColor:"#182a27",alignItems:"center",paddingTop:11,gap:10},
 fan:{width:25,height:25,borderWidth:1.5,borderColor:"#567b6f",borderRadius:20,alignItems:"center",justifyContent:"center"},
 fanDot:{width:6,height:6,borderRadius:4,backgroundColor:"#9df8da"},
 power:{width:14,height:3,borderRadius:2,backgroundColor:"#9df8da",marginTop:4},
 magnifier:{position:"absolute",left:88,top:43,width:92,height:92},
 lens:{width:76,height:76,borderRadius:38,borderWidth:4,borderColor:"#9df8da",backgroundColor:"rgba(20,43,35,.63)",alignItems:"center",justifyContent:"center"},
 innerLens:{width:62,height:62,borderWidth:1,borderColor:"rgba(218,255,236,.24)",borderRadius:31},
 reflection:{position:"absolute",left:11,top:9,width:20,height:4,borderRadius:3,backgroundColor:"#e1fff2",transform:[{rotate:"-35deg"}],opacity:.8},
 handle:{position:"absolute",left:60,top:68,width:39,height:12,borderRadius:6,backgroundColor:"#9df8da",transform:[{rotate:"45deg"}]},
 brand:{fontSize:34,fontWeight:"800",letterSpacing:-1.2,color:"#eef5f3"},
 accent:{color:"#9df8da"},
 caption:{marginTop:7,color:"#a4b5b5",fontSize:14,letterSpacing:.1}
});
