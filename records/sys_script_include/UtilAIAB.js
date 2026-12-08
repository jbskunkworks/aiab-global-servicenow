/**
 * UtilAIAB - Customer-extensible utility functions for AI in a Box
 * 
 * This class extends UtilBaseAIAB. Customers can override methods here
 * to customize utility behavior (e.g., custom chunking logic, markdown conversion).
 * 
 * DO NOT edit UtilBaseAIAB - your changes will be overwritten on upgrade.
 * Instead, override methods in this class.
 * 
 * Example override:
 *   chunkText: function(text, chunkSize) {
 *       // Custom pre-processing
 *       text = text.replace(/\s+/g, ' ');
 *       // Call parent method
 *       return UtilBaseAIAB.prototype.chunkText.call(this, text, chunkSize);
 *   }
 */
var UtilAIAB = Class.create();
UtilAIAB.prototype = Object.extendsObject(UtilBaseAIAB, {
    // Override methods here to customize behavior
    type: 'UtilAIAB'
});
export default {
  "sys_id": "cd8e7f2183cf36504d4fccb6feaad3f3",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "name": "UtilAIAB",
  },
  "script": UtilAIAB,
};
