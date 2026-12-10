import test from 'node:test';
import assert from 'node:assert/strict';
import {parentPortalSection, parentMobileArea} from '../src/lib/parentPortalNavigation.mjs';
test('children list, detail and switch have clear individual titles',()=>{
 assert.deepEqual(parentPortalSection('/parent/children'),{area:'children',title:'Urus Anak'});
 assert.equal(parentPortalSection('/parent/children/qa').title,'Profil Anak');
 assert.equal(parentPortalSection('/parent/child/qa').title,'Profil Anak');
 assert.equal(parentPortalSection('/parent/select-child').title,'Pilih Profil Anak');
});
test('three mobile destinations plus a More menu and no prefix collisions',()=>{
 assert.equal(parentMobileArea('/parent'),'home');
 assert.equal(parentMobileArea('/parent/approvals'),'rewards');
 assert.equal(parentMobileArea('/parent/profile'),'more');
 assert.equal(parentMobileArea('/notifications'),'more');
 assert.equal(parentMobileArea('/parent/children-extra'),null);
 assert.equal(parentMobileArea('/study'),null);
});
