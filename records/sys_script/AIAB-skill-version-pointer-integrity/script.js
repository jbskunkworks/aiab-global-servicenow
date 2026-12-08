if (current.getValue('u_current_version')) {
  var v = new GlideRecord('u_ai_skill_version');
  if (
    !v.get(current.getValue('u_current_version'))
    || v.getValue('u_skill') !== current.getUniqueValue()
    || v.getValue('u_state') !== 'approved'
  ) {
    gs.addErrorMessage('Approved version for this skill required');
    current.setAbortAction(true);
  } else {
    var metadata = JSON.parse(v.getValue('u_metadata') || '{}');
    if (metadata.name !== current.getValue('u_name')) {
      gs.addErrorMessage('Published package name is immutable; create a different package');
      current.setAbortAction(true);
    }
    current.setValue('u_description', metadata.description || '');
  }
}
