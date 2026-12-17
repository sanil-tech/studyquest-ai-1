import React,{useEffect,useRef,useState} from "react";
import * as THREE from "three";
import ShapeMark from "./BentukShapeMark";
import {bentukSolidKinds} from "@/data/kssr/bentukSolidTokens.mjs";

const width=116;
const TURN_MS=1110;
const BASE_MS=620;
const ease=t=>t*t*(3-2*t);
const material=(color,roughness=.44,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const supported=new Set(bentukSolidKinds);
function makeSolid(kind){
 const group=new THREE.Group();
 const add=(geometry,mat,x=0,y=0,z=0,parent=group)=>{
  const mesh=new THREE.Mesh(geometry,mat);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
 };
 const box=(x,y,z,mat,cy=0)=>add(new THREE.BoxGeometry(x,y,z),mat,0,cy);
 const neutral=()=>material(0x91a2b3,.54);
 let baseMark=null;
 if(kind==="dadu"){
  const ivory=material(0xffedcf,.37),pip=material(0x201d21,.56);
  box(1.32,1.32,1.32,ivory);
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
 }else if(kind==="kubus"){
  box(1.45,1.45,1.45,neutral());
 }else if(kind==="kuboid"){
  box(1.94,.93,1.2,neutral());
 }else if(kind==="kotak-pensel"){
  box(2.06,.57,.84,material(0x735aa3,.6),-.10);
  box(2.09,.19,.87,material(0x9f86c2,.47),.28);
 }else if(kind==="kotak-kasut"){
  box(1.9,.78,1.18,material(0x007f82,.62),-.13);
  box(1.95,.22,1.22,material(0x1cbdba,.58),.37);
 }else if(kind==="tin"){
  const steel=material(0xd6a29a,.26,.4),red=material(0xb32229,.28,.25);
  add(new THREE.CylinderGeometry(.59,.59,1.49,32),[red,steel,steel]);
  for(const y of [-.731,.731]){
   const rim=add(new THREE.TorusGeometry(.579,.027,6,32),steel,0,y);rim.rotation.x=Math.PI/2;
  }
 }else if(kind==="silinder"){
  add(new THREE.CylinderGeometry(.62,.62,1.54,32),neutral());
 }else if(kind==="kapur"){
  add(new THREE.CylinderGeometry(.25,.25,1.83,32),material(0xd7e2c2,.88)).rotation.z=-.28;
 }else if(kind==="kon"){
  add(new THREE.ConeGeometry(.72,1.58,32),neutral());
 }else if(kind==="topi-pesta"){
  add(new THREE.ConeGeometry(.72,1.58,32),material(0xf77718,.45));
 }else if(kind==="bola"){
  add(new THREE.SphereGeometry(.77,30,23),material(0x0f4abf,.30));
 }else if(kind==="sfera"||kind==="manik"){
  add(new THREE.SphereGeometry(.77,30,23),kind==="sfera"?neutral():material(0x9f64d1,.34));
 }else if(kind==="piramid-persegi"||kind==="piramid-model"){
  const q=.85,bottom=-.58,peak=.96;
  const pts=[[-q,bottom,-q],[-q,bottom,q],[q,bottom,q],[q,bottom,-q]];
  const triangles=[];
  for(let i=0;i<4;i++)triangles.push(...pts[i],...pts[(i+1)%4],0,peak,0);
  triangles.push(...pts[0],...pts[3],...pts[2],...pts[0],...pts[2],...pts[1]);
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute("position",new THREE.Float32BufferAttribute(triangles,3));
  geometry.computeVertexNormals();
  add(geometry,kind==="piramid-model"?neutral():material(0xe8b724,.48));
  const square=add(new THREE.PlaneGeometry(q*2,q*2),new THREE.MeshBasicMaterial({color:0xffe18b,side:THREE.DoubleSide}),0,bottom-.01);
  square.rotation.x=Math.PI/2;
  const outline=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map(([x,y,z])=>new THREE.Vector3(x,y-.014,z))),new THREE.LineBasicMaterial({color:0x70400a}));
  group.add(outline);square.visible=outline.visible=false;
  baseMark=show=>{square.visible=outline.visible=show;};
 }
 return {group,baseMark};
}
// Software projection of the same 3D vertices for devices without WebGL.
function softwareSolidRenderer(){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 const A=new THREE.Vector3(),B=new THREE.Vector3(),C=new THREE.Vector3(),N=new THREE.Vector3(),L=new THREE.Vector3(),eye=new THREE.Vector3();
 const light=new THREE.Vector3(-.42,.82,.68).normalize();
 const color=new THREE.Color();
 let size=width,items=[];
 function path(){const p=document.createElementNS(svg.namespaceURI,"path");svg.appendChild(p);return p;}
 return {
  domElement:svg,
  setSize:w=>{size=w;svg.setAttribute("viewBox",[-w/2,-w/2,w,w].join(" "));},
  setClearColor:()=>{},
  render(scene,camera){
   camera.updateMatrixWorld();scene.updateMatrixWorld();
   const faces=[],lines=[], coord=p=>`${(p.x*size/2).toFixed(2)},${(-p.y*size/2).toFixed(2)}`;
   const at=(v,positions,i,m)=>v.fromBufferAttribute(positions,i).applyMatrix4(m);
   scene.traverseVisible(obj=>{
    const geom=obj.geometry;
    if(!geom)return;
    const pos=geom.attributes.position,indices=geom.index,m=obj.matrixWorld;
    if(!pos)return;
    if(obj.isLineLoop){
     const pts=[];
     for(let i=0;i<pos.count;i++)pts.push(coord(at(A,pos,i,m).project(camera)));
     lines.push({d:"M"+pts.join("L")+"Z",stroke:obj.material.color.getStyle(),fill:"none",sw:"1.6"});
     return;
    }
    if(!obj.isMesh)return;
    const cameraForward=camera.getWorldDirection(eye).negate();
    const range=Array.isArray(obj.material)?geom.groups:[{start:0,count:indices?.count??pos.count,materialIndex:0}];
    for(const {start,count,materialIndex} of range){
     const mat=Array.isArray(obj.material)?obj.material[materialIndex]:obj.material;
     for(let i=start;i+2<start+count;i+=3){
      at(A,pos,indices?indices.getX(i):i,m);
      at(B,pos,indices?indices.getX(i+1):i+1,m);
      at(C,pos,indices?indices.getX(i+2):i+2,m);
      N.subVectors(B,A).cross(L.subVectors(C,A)).normalize();
      if(N.dot(cameraForward)<=0&&mat.side!==THREE.DoubleSide)continue;
      const strength=mat.isMeshBasicMaterial?1:.49+.67*Math.max(0,N.dot(light));
      const fill=color.copy(mat.color).multiplyScalar(strength).getStyle();
      A.project(camera);B.project(camera);C.project(camera);
      faces.push({z:(A.z+B.z+C.z)/3,d:"M"+coord(A)+"L"+coord(B)+"L"+coord(C)+"Z",fill,stroke:fill,sw:".24"});
     }
    }
   });
   faces.sort((a,b)=>b.z-a.z);
   const display=[...faces,...lines];
   display.forEach(({d,fill,stroke,sw},i)=>{
    const el=items[i]??(items[i]=path());
    el.setAttribute("d",d);el.setAttribute("fill",fill);el.setAttribute("stroke",stroke);el.setAttribute("stroke-width",sw);el.setAttribute("stroke-linejoin","round");
   });
   while(items.length>display.length)items.pop().remove();
  },
 };
}
let hasWebGL=true;
export default function BentukSolidModel({kind,label,tone,turnSignal,showBase,bottomView=false,alternateView=false,size=width}){
 const host=useRef(null),model=useRef(null);
 const [engine,setEngine]=useState("fallback"),[alternate,setAlternate]=useState(false);
 useEffect(()=>{
  if(!supported.has(kind))return undefined;
  const node=host.current,videoQuery=window.matchMedia("(prefers-reduced-motion: reduce)");
  let renderer,renderMode="webgl";
  if(hasWebGL)try{renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power"});}
  catch{hasWebGL=false;}
  if(!renderer){renderMode="svg-3d";renderer=softwareSolidRenderer();}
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
  const defaultYaw=baseMark?-.43:-.49;
  const state={yaw:alternateView ? .59 :defaultYaw,tilt:bottomView?-2.78:1.75,base:false,raf:0,alt:alternateView};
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
    move(show?-.30:defaultYaw,show||bottomView?-2.78:1.75,BASE_MS);
   },
  };
  const reduce=()=>{if(animation&&videoQuery.matches)move(animation.endYaw,animation.endTilt,0);};
  const contextLost=e=>{
   e.preventDefault();
   renderer.domElement.remove();
   renderer.dispose();
   renderMode="svg-3d";renderer=softwareSolidRenderer();configure();draw();setEngine(renderMode);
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
 },[kind,bottomView,alternateView]);
 useEffect(()=>{
  if(!turnSignal)return;
  model.current?.turn(turnSignal!=="speech");
  setAlternate(a=>!a);
 },[turnSignal]);
 useEffect(()=>{model.current?.base(Boolean(showBase));},[showBase,kind,bottomView,alternateView]);
 return <div className="relative max-w-full shrink-0" style={{width:size,height:size}} role={label?"img":undefined} aria-label={label} aria-hidden={label?undefined:true} data-solid-engine={engine}>
  <div ref={host} className={"absolute inset-0 "+(engine==="fallback"?"invisible":"")} aria-hidden="true"/>
  {engine==="fallback"&&<ShapeMark token={showBase?kind+"@tapak":(alternate||alternateView)?kind+"@sisi-lain":kind} width={size} tone={tone}/>}
 </div>;
}
