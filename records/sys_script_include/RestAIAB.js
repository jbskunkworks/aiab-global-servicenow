/**
 * RestAIAB - Customer-extensible REST handler for AI in a Box
 * 
 * This class extends RestBaseAIAB. Customers can override methods here
 * to customize behavior (e.g., custom MID server selection, auth handling).
 * 
 * DO NOT edit RestBaseAIAB - your changes will be overwritten on upgrade.
 * Instead, override methods in this class.
 * 
 * Example override:
 *   send: function(restObj) {
 *       // Custom logic here
 *       restObj.headers = restObj.headers || {};
 *       restObj.headers['X-Custom-Header'] = 'value';
 *       return RestBaseAIAB.prototype.send.call(this, restObj);
 *   }
 */
var RestAIAB = Class.create();
RestAIAB.prototype = Object.extendsObject(RestBaseAIAB, {
    // Override methods here to customize behavior
    type: 'RestAIAB'
});
export default {
  "sys_id": "94cd37ed838f36504d4fccb6feaad3ac",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "name": "RestAIAB",
  },
  "script": RestAIAB,
};
