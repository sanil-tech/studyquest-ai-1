import {writeFileSync} from "node:fs";
import {makeAddSubPublishCandidate} from "../src/data/kssr/tambahTolakPublishCandidate.mjs";
const bundle=makeAddSubPublishCandidate();
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(bundle));
console.log(JSON.stringify({status:bundle.status,topicId:bundle.topicId,subtopics:bundle.topics.length,voices:bundle.slots}));
