// Guided practice in the teacher preview only; not the scored pupil question bank.
const item=(type,atas,bawah,{kind='fruit',wide=null,reverse=false}={}) => {
  const sama=atas===bawah;
  const larger=atas>bawah?'atas':'bawah';
  const smaller=atas<bawah?'atas':'bawah';
  const choices=type==='sama'?['sama','tidak']:['atas','bawah'];
  return Object.freeze({type,model:{atas,bawah},kind,wide,
    choices:reverse?choices.reverse():choices,
    correct:type==='sama'?(sama?'sama':'tidak'):type==='lebih'?larger:smaller,
    feedback:'quiz-betul-'+(sama?'sama':larger)});
};

export const PADANAN_CORE=Object.freeze([
  item('lebih',4,3),
  item('kurang',5,3),
  item('sama',3,3),
  item('lebih',2,4),
  item('sama',5,4,{kind:'cap',reverse:true}),
]);

export const PADANAN_BONUS=Object.freeze([
  item('sama',4,4,{kind:'cap',wide:'bawah',reverse:true}),
  item('kurang',3,6,{wide:'atas'}),
  item('lebih',6,4,{kind:'cap',wide:'bawah'}),
  item('sama',3,4,{kind:'cap',wide:'atas'}),
  item('sama',5,5,{wide:'atas'}),
]);
