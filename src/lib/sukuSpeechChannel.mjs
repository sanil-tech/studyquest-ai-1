// A Studio journey has exactly one narration output, including pending play().
export function createSukuSpeechChannel(){
 let owner=null;
 return {
  play(node){
   if(owner!==node){
    const previous=owner;
    owner=node;
    previous?.pause();
   }
   return node.play();
  },
  current(node){return owner===node;},
  release(node){if(owner===node)owner=null;node.pause();},
  stop(){
   const previous=owner;
   owner=null;
   previous?.pause();
  }
 };
}
