var SkillAdminAIAB=Class.create();
SkillAdminAIAB.prototype={
 initialize:function(){},
 admin:function(){if(!gs.hasRole('u_ai_in_a_box_admin'))throw 'AIAB administrator required';},
 hash:function(s){return String(new GlideDigest().getSHA256Hex(s));},
 parse:function(raw,name){
  // Native v1 compatibility subset: ordinary scalar frontmatter only. More complex
  // portable YAML remains a draft, never silently rewritten or approved.
  if(typeof raw!=='string'||raw.length>65536||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(raw))throw 'Invalid or oversized SKILL.md';
  var m=/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/.exec(raw);if(!m)throw 'YAML frontmatter required';
  var meta={},lines=m[1].split(/\r?\n/),allowed=['name','description','license','compatibility','allowed-tools'];
  for(var i=0;i<lines.length;i++){
   var line=lines[i];if(!line.trim()||/^\s*#/.test(line))continue;
   var p=/^([a-z][a-z-]*):[ \t]*(.*)$/.exec(line);if(!p||allowed.indexOf(p[1])<0||Object.prototype.hasOwnProperty.call(meta,p[1]))throw 'Native v1 requires unique scalar standard frontmatter; preserve advanced YAML as draft';
   var v=p[2];if(/^[!&*\[\]{>|]/.test(v))throw 'YAML tags, aliases, collections and block scalars unsupported natively';
   if(v.charAt(0)==='"'){try{v=JSON.parse(v);}catch(e){throw 'Invalid quoted scalar';}}
   else if(v.charAt(0)==="'"){if(v.charAt(v.length-1)!=="'")throw 'Invalid quoted scalar';v=v.substring(1,v.length-1).replace(/''/g,"'");}
   if(typeof v!=='string')throw 'String scalar required';meta[p[1]]=v;
  }
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.name||'')||meta.name.length>64||meta.name!==name)throw 'Native v1 ASCII package name mismatch';
  if(!meta.description||meta.description.length>1024||meta.compatibility&&meta.compatibility.length>500)throw 'Invalid metadata';
  return meta;
 },
 importDraft:function(skillId,raw,files){
  this.admin();var s=new GlideRecord('u_ai_skill');if(!s.get(skillId))throw 'Skill unavailable';
  if(!Array.isArray(files)||files.length>127)throw 'Package entry limit';
  var entries=[{path:'SKILL.md',base64:String(GlideStringUtil.base64Encode(raw)),mediaType:'text/markdown',type:'file'}].concat(files),seen={},total=0,policy=new CatalogPolicyAIAB();
  // Validate complete manifest before inserting anything; no archive extraction.
  for(var i=0;i<entries.length;i++){
   var f=entries[i],key=String(f.path).toLowerCase();if(f.type!=='file'||!policy.path(f.path)||/[^\x20-\x7e]/.test(f.path)||seen[key])throw 'Unsafe or duplicate package member';
   if(f.attachmentId){var staged=new GlideRecord('sys_attachment');if(!staged.get(f.attachmentId)||staged.getValue('table_name')!=='u_ai_skill'||staged.getValue('table_sys_id')!==String(skillId)||Number(staged.getValue('size_bytes'))>65536)throw 'Staged attachment binding invalid';total+=Number(staged.getValue('size_bytes'));}
   else{if(typeof f.base64!=='string'||f.base64.length>87384||! /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(f.base64)||!/^text\//.test(f.mediaType||''))throw 'Inline import requires bounded UTF-8 text; upload binary attachment to skill first';f.text=String(GlideStringUtil.base64Decode(f.base64));if(String(GlideStringUtil.base64Encode(f.text))!==f.base64||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(f.text))throw 'Invalid UTF-8 text';total+=Math.floor(f.base64.length*3/4);}
   if(!/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(f.mediaType||''))throw 'Invalid media type';
   seen[key]=true;if(total>1048576)throw 'Package byte limit';
  }
  var v=new GlideRecord('u_ai_skill_version');v.initialize();v.setValue('u_skill',skillId);v.setValue('u_state','draft');v.setValue('u_raw',raw);
  var max=new GlideRecord('u_ai_skill_version');max.addQuery('u_skill',skillId);max.orderByDesc('u_revision');max.setLimit(1);max.query();var last=max.next()?Number(max.getValue('u_revision')):0;v.setValue('u_revision',last+1);
  var vid=v.insert();if(!vid)throw 'Draft insert failed';
  for(i=0;i<entries.length;i++){
   f=entries[i];var r=new GlideRecord('u_ai_skill_resource');r.initialize();r.setValue('u_version',vid);r.setValue('u_path',f.path);r.setValue('u_media_type',f.mediaType);var rid=r.insert();if(!rid)throw 'Resource insert failed';
   var attachments=new GlideSysAttachment(),aid=f.attachmentId?attachments.writeContentStream(r,f.path.split('/').pop(),f.mediaType,attachments.getContentStream(f.attachmentId)):attachments.write(r,f.path.split('/').pop(),f.mediaType,f.text);if(!aid)throw 'Attachment insert failed';
   if(f.text!==undefined)r.setValue('u_text',f.text);
   var a=new GlideRecord('sys_attachment');if(!a.get(aid)||Number(a.getValue('size_bytes'))>65536)throw 'Attachment size invalid';
   r.setValue('u_attachment',aid);r.setValue('u_bytes',a.getValue('size_bytes'));r.setValue('u_hash',new GlideDigest().getSHA256HexFromInputStream(new GlideSysAttachment().getContentStream(aid)));r.update();
  }
  return String(vid);
 },
 validate:function(versionId){
  this.admin();var v=new GlideRecord('u_ai_skill_version');if(!v.get(versionId))throw 'Version unavailable';var s=new GlideRecord('u_ai_skill');if(!s.get(v.getValue('u_skill')))throw 'Skill unavailable';
  var meta=this.parse(v.getValue('u_raw'),s.getValue('u_name')),manifest=[],seen={},total=0,r=new GlideRecord('u_ai_skill_resource');r.addQuery('u_version',versionId);r.orderBy('u_path');r.query();
  while(r.next()){
   var path=r.getValue('u_path'),key=path.toLowerCase(),a=new GlideRecord('sys_attachment');if(!new CatalogPolicyAIAB().path(path)||seen[key]||!a.get(r.getValue('u_attachment'))||a.getValue('table_name')!=='u_ai_skill_resource'||a.getValue('table_sys_id')!==r.getUniqueValue())throw 'Invalid resource binding';seen[key]=true;
   var size=Number(a.getValue('size_bytes')),hash=String(new GlideDigest().getSHA256HexFromInputStream(new GlideSysAttachment().getContentStream(a.getUniqueValue())));if(size>65536||hash!==r.getValue('u_hash')||size!==Number(r.getValue('u_bytes')))throw 'Resource integrity failed';total+=size;if(total>1048576||manifest.length>=128)throw 'Package size limit';
   if(path==='SKILL.md'&&hash!==this.hash(v.getValue('u_raw')))throw 'SKILL.md attachment mismatch';
   manifest.push({path:path,bytes:size,hash:hash,mediaType:r.getValue('u_media_type')});
  }if(!seen['skill.md'])throw 'SKILL.md manifest entry required';
  return {metadata:meta,manifest:manifest,contentHash:this.hash(v.getValue('u_raw')),packageHash:this.hash('aiab-manifest-v1\n'+JSON.stringify(manifest)),scriptExecution:'unsupported',allowedTools:'preserved_not_authority'};
 },
 publish:function(versionId){
  this.admin();var checked=this.validate(versionId),v=new GlideRecord('u_ai_skill_version');v.get(versionId);if(v.getValue('u_state')!=='draft')throw 'Only drafts can be published';
  v.setValue('u_metadata',JSON.stringify(checked.metadata));v.setValue('u_hash',checked.contentHash);v.setValue('u_manifest',JSON.stringify(checked.manifest));v.setValue('u_package_hash',checked.packageHash);v.setValue('u_state','approved');v.setValue('u_approved_by',gs.getUserID());v.setValue('u_approved_on',new GlideDateTime());if(!v.update())throw 'Publish failed';
  var s=new GlideRecord('u_ai_skill');s.get(v.getValue('u_skill'));s.setValue('u_current_version',versionId);s.setValue('u_description',checked.metadata.description);s.update();return checked;
 },
 type:'SkillAdminAIAB'
};

export default {
  "sys_id": "181799f2936093d016c8fd18dd03d634",
  "table": "sys_script_include",
  "fields": {
    "name": "SkillAdminAIAB",
  },
  "script": SkillAdminAIAB,
};
