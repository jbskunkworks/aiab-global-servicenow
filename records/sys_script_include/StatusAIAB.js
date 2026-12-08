/**
 * StatusAIAB - Customer-extensible status checker for AI in a Box
 * 
 * This class extends StatusBaseAIAB. Customers can override methods here
 * to add custom health checks or modify status behavior.
 * 
 * DO NOT edit StatusBaseAIAB - your changes will be overwritten on upgrade.
 * Instead, override methods in this class.
 * 
 * Example override:
 *   status: function() {
 *       // Call parent method first
 *       var result = StatusBaseAIAB.prototype.status.call(this);
 *       // Add custom status check
 *       result.customCheck = { label: 'Custom', buttonText: 'OK', className: 'btn btn-success' };
 *       return result;
 *   }
 */
var StatusAIAB = Class.create();
StatusAIAB.prototype = Object.extendsObject(StatusBaseAIAB, {
    // Override methods here to customize behavior
    type: 'StatusAIAB'
});
export default {
  "sys_id": "8b6ebb2183cf36504d4fccb6feaad384",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "name": "StatusAIAB",
  },
  "script": StatusAIAB,
};
