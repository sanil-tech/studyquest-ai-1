import React,{useEffect,useRef,useState} from "react";
import * as THREE from "three";
import { SVGRenderer } from "three/addons/renderers/SVGRenderer.js";
import ShapeMark from "./BentukShapeMark";

const width=116;
const TURN_MS=1110;
const BASE_MS=620;
const ease=t=>t*t*(3-2*t);
const material=(color,roughness=.44,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const supported=new Set(["dadu","kotak-kasut","tin","topi-pesta","bola","piramid-persegi"]);
function makeSolid(kind){
 const group=new THREE.Group();
 const add=(geometry,mat,x=0,y=0,z=0,parent=group)=>{
  const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 };
 const box=(x,y,z,mat,cy=0)=>add(new THREE.BoxGeometry(x,y,z),mat,0,cy);
 let baseMark=null;
 if(kind==="dadu"){
  const orange=material(0xf9aa66,.32),pip=material(0x273047,.5);
  box(1.32,1.32,1.32,orange);
  const half=.662;
  const faces=[
   [[0,0,half],0,[[-.27,.27],[.27,-.27]]],
   [[half,0,0],Math.PI/2,[[-.27,.27],[.27,.27],[0,0],[-.27,-.27],[.27,-.27]]],
   [[-half,0,0],-Math.PI/2,[[-.27,.27],[0,0],[.27,-.27]]],
   [[0,0,-half],Math.PI,[[-.27,.27],[.27,.27],[-.27,-.27],[.27,-.27]]],
  ];
  for(const [p,ry,dots] of faces){
   const face=new THREE.Group();face.position.set(...p);face.rotation.y=ry;group.add(face);
   for(const [x,y] of dots)add(new THREE.CircleGeometry(.086,20),pip,x,y,0,face);
  }
  const top=new THREE.Group();top.position.set(0,half,0);top.rotation.x=-Math.PI/2;group.add(top);
  add(new THREE.CircleGeometry(.088,20),pip,0,0,0,top);
  const bottom=new THREE.Group();bottom.position.set(0,-half,0);bottom.rotation.x=Math.PI/2;group.add(bottom);
  for(const x of [-.26,.26])for(const y of [-.28,0,.28])add(new THREE.CircleGeometry(.086,20),pip,x,y,0,bottom);
 }else if(kind==="kotak-kasut"){
  box(1.9,.78,1.18,material(0x319f90,.74),-.13);
  box(1.95,.22,1.22,material(0x77d6bb,.65),.37);
 }else if(kind==="tin"){
  const steel=material(0xc8d7e1,.30,.35),teal=material(0x319fb8,.38,.12);
  add(new THREE.CylinderGeometry(.59,.59,1.49,32),[teal,steel,steel]);
  for(const y of [-.731,.731]){
   const rim=add(new THREE.TorusGeometry(.579,.027,6,32),steel,0,y);rim.rotation.x=Math.PI/2;
  }
 }else if(kind==="topi-pesta"){
  add(new THREE.ConeGeometry(.72,1.58,32),material(0xf5ad53,.46));
 }else if(kind==="bola"){
  add(new THREE.SphereGeometry(.77,30,23),material(0x72bdf1,.28));
 }else if(kind==="piramid-persegi"){
  const q=.85,bottom=-.58,peak=.96;
  const pts=[[-q,bottom,-q],[-q,bottom,q],[q,bottom,q],[q,bottom,-q]];
  const triangles=[];
  for(let i=0;i<4;i++)triangles.push(...pts[i],...pts[(i+1)%4],0,peak,0);
  triangles.push(...pts[0],...pts[3],...pts[2],...pts[0],...pts[2],...pts[1]);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(triangles,3));
  geometry.computeVertexNormals();
  add(geometry,material(0x69bfae,.53));
  const square=add(new THREE.PlaneGeometry(q*2,q*2),new THREE.MeshBasicMaterial({color:0xffe18b,side:THREE.DoubleSide}),0,bottom-.01);
  square.rotation.x=Math.PI/2;
  const outline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x,y,z])=>new THREE.Vector3(x,y-.014,z))),new THREE.LineBasicMaterial({color:0x70400a}));
  group.add(outline);square.visible=outline.visible=false;
  baseMark=show=>{square.visible=outline.visible=show;};
 }
 return {group,baseMark};
}
export default function BentukSolidModel({kind,label,tone,turnSignal,showBase}){
 const host=useRef(null),model=useRef(null);
 const [engine,setEngine]=useState("fallback"),[alternate,setAlternate]=useState(false);
 useEffect(()=>{
  if(!supported.has(kind))return undefined;
  const node=host.current,videoQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  let renderer,renderMode="webgl";
  try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}
  catch{renderMode="svg-3d";renderer=new SVGRenderer();}
  function configure(){
   renderer.setSize(width,width,false);
   renderer.setPixelRatio?.(Math.min(window.devicePixelRatio||1,2));
   renderer.setClearColor(0,0);
   renderer.domElement.setAttribute("aria-hidden","true");
   renderer.domElement.setAttribute("class","block size-full");
   node.appendChild(renderer.domElement);
  }
  configure();
  const scene=new THREE.Scene();
  const camera=new THREE.OrthographicCamera(-1.53,1.53,1.53,-1.53,.1,20);
  const {group,baseMark}=makeSolid(kind);
  scene.add(group,new THREE.HemisphereLight(0xfffaf1,0x738799,2.25));
  const key=new THREE.DirectionalLight(0xfff3df,2.1);key.position.set(-3,5,4);scene.add(key);
  const rim=new THREE.DirectionalLight(0xdeecff,.65);rim.position.set(3,1,-4);scene.add(rim);
  const state={yaw:kind==="piramid-persegi"?-.43:-.49,tilt:1.75,base:false,raf:0,alt:false};
  let animation=null;
  function draw(){
   group.rotation.y=state.yaw;
   camera.position.set(0,state.tilt,5);camera.lookAt(0,0,0);
   baseMark?.(state.base);
   renderer.render(scene,camera);
   if(renderMode==="svg-3d")renderer.domElement.style.backgroundColor="transparent";
   node.dataset.solidYaw=state.yaw.toFixed(3);
  }
  function frame(t){
   if(!animation)return;
   const fraction=Math.min(1,(t-animation.start)/animation.ms);
   state.yaw=THREE.MathUtils.lerp(animation.yaw,animation.endYaw,ease(fraction));
   state.tilt=THREE.MathUtils.lerp(animation.tilt,animation.endTilt,ease(fraction));
   draw();
   if(fraction<1)state.raf=requestAnimationFrame(frame);
   else {animation=null;delete node.dataset.solidTurning;}
  }
  function move(yaw,tilt,ms,turn=false){
   cancelAnimationFrame(state.raf);
   if(videoQuery.matches){animation=null;state.yaw=yaw;state.tilt=tilt;delete node.dataset.solidTurning;draw();return;}
   animation={start:performance.now(),ms,yaw:state.yaw,tilt:state.tilt,endYaw:yaw,endTilt:tilt};
   if(turn)node.dataset.solidTurning="true";
   state.raf=requestAnimationFrame(frame);
  }
  model.current={
   turn:manual=>{state.alt=!state.alt;move(state.alt ? .59 : -.49,1.75,manual?1600:TURN_MS,true);},
   base:show=>{
    if(!baseMark||state.base===show)return;
    state.base=show;
    move(show?-.30:-.43,show?-2.78:1.75,BASE_MS);
   },
  };
  const reduce=()=>{if(animation&&videoQuery.matches)move(animation.endYaw,animation.endTilt,0);};
  const contextLost=e=>{
   e.preventDefault();
   renderer.domElement.remove();
   renderer.dispose();
   renderMode="svg-3d";renderer=new SVGRenderer();configure();draw();setEngine(renderMode);
  };
  videoQuery.addEventListener("change",reduce);
  renderer.domElement.addEventListener("webglcontextlost",contextLost);
  draw();setEngine(renderMode);
  return ()=>{
   cancelAnimationFrame(state.raf);model.current=null;delete node.dataset.solidTurning;
   videoQuery.removeEventListener("change",reduce);
   renderer.domElement.removeEventListener("webglcontextlost",contextLost);
   const disposed=new Set();
   group.traverse(obj=>{for(const a of [obj.geometry,...[obj.material].flat()])if(a&&!disposed.has(a)){a.dispose();disposed.add(a);}});
   renderer.dispose?.();renderer.forceContextLoss?.();renderer.domElement.remove();
  };
 },[kind]);
 useEffect(()=>{
  if(!turnSignal)return;
  model.current?.turn(turnSignal!=="speech");
  setAlternate(a=>!a);
 },[turnSignal]);
 useEffect(()=>{model.current?.base(Boolean(showBase));},[showBase]);
 return <div className="relative size-[116px] max-w-full" role="img" aria-label={label} data-solid-engine={engine}>
  <div ref={host} className={"absolute inset-0 "+(engine==="fallback"?"invisible":"")} aria-hidden="true"/>
  {engine==="fallback"&&<ShapeMark token={showBase?kind+"@tapak":alternate?kind+"@sisi-lain":kind} width={width} tone={tone}/>}
 </div>;
}
