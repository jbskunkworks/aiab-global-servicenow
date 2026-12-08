(function(){
 function stop(message){gs.addErrorMessage(message);current.setAbortAction(true);}
 var prior=previous&&previous.getValue('u_state'),state=current.getValue('u_state');
 if(prior==='approved'){
  // Audited quarantine is the only repair transition for pre-existing invalid
  // approved rows. Never mutate their bytes/provenance or freeze them as valid.
  var repair=state==='quarantined',fields=['u_raw','u_skill','u_revision','u_hash','u_metadata','u_manifest','u_package_hash','u_approved_by','u_approved_on'];
  for(var i=0;i<fields.length;i++)if(current.getValue(fields[i])!==previous.getValue(fields[i]))repair=false;
  if(repair&&gs.hasRole('u_ai_in_a_box_admin')){var invalid=false;try{new SkillAdminAIAB().validate(current.getUniqueValue());}catch(e){invalid=true;}if(invalid)return;}
  stop('Approved versions are immutable; create a draft or quarantine an invalid historical version');return;
 }
 if(state!=='approved')return;
 if(current.isNewRecord()){stop('Approved inserts are prohibited; import a draft then validate and publish');return;}
 try{
  var stored=new GlideRecord('u_ai_skill_version');if(!stored.get(current.getUniqueValue())||stored.getValue('u_raw')!==current.getValue('u_raw')||stored.getValue('u_skill')!==current.getValue('u_skill'))throw 'Save draft content before publishing';
  var checked=new SkillAdminAIAB().validate(current.getUniqueValue());
  current.setValue('u_hash',checked.contentHash);current.setValue('u_metadata',JSON.stringify(checked.metadata));current.setValue('u_manifest',JSON.stringify(checked.manifest));current.setValue('u_package_hash',checked.packageHash);current.setValue('u_approved_by',gs.getUserID());current.setValue('u_approved_on',new GlideDateTime());current.setValue('u_diagnostics','Validated by mandatory native approval transition');
 }catch(error){stop('Publication validation failed: '+String(error));}
})();
