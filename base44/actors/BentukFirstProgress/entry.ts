import {Actor,ActorError} from "base44:runtime/actors";
import {createClientFromRequest} from "npm:@base44/sdk@0.8.65";
import {serialBentukProvisioner} from "../../shared/bentukFirstProgress.mjs";

export default class BentukFirstProgress extends Actor {
 static callable=["ensure"];
 async ensure(input,{identity,request}){
  if(identity?.type!=="service")throw new ActorError(403,"Server call only");
  // Use the real caller's SDK data context. The provisioner checks database anchors again.
  this.ensureFirst??=serialBentukProvisioner({
   storage:this.storage,
   db:createClientFromRequest(request).asServiceRole.entities,
  });
  return await this.ensureFirst(input);
 }
}
