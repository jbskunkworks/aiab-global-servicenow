/**
 * ReqInfraAIAB - Demo infrastructure request handler
 * 
 * Used to request demo MID server infrastructure from tryaiinabox.com
 * for customers who want to test with a MID server without setting up their own.
 * 
 * This is NOT extensible - no Base class pattern here.
 */
var ReqInfraAIAB = Class.create();
ReqInfraAIAB.prototype = {
    initialize: function() {},
    
    /**
     * Create a MID server user with the given password
     * @param {string} password - Password for the MID user
     * @returns {Object} Result object with status and user_id
     */
    createMidUser: function(password) {
        var user_name = 'tryaiinabox-mid-user';
        
        var sys_user = new GlideRecord('sys_user');
        if (sys_user.get('user_name', user_name)) {
            sys_user.deleteRecord();
        }
        
        sys_user.newRecord();
        sys_user.setValue('user_name', user_name);
        sys_user.user_password.setDisplayValue(password);
        sys_user.setValue('password_needs_reset', false);
        
        var userGR = sys_user.insert();
        
        // add mid_server role
        var giveRole = new GlideRecord('sys_user_has_role');
        giveRole.newRecord();
        giveRole.setValue('user', userGR);
        giveRole.setDisplayValue('role', 'mid_server');
        var roleGR = giveRole.insert();
        
        return {
            status: "success",
            message: "create user and gave role",
            user_id: userGR
        };
    },
    
    /**
     * Generate a secure password meeting ServiceNow requirements
     * @returns {string} Generated password
     */
    generatePassword: function() {
        var password = '',
            size = 8,
            chars = [
                'abcdefghijklmnopqrstuvwxyz',
                'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
                '0123456789'
            ];

        // Get the password policy with the largest minimum-length value
        var policy = new global.GlideQuery.parse('password_policy', 'ORDERBYDESCminimun_password_length')
            .limit(1)
            .select('minimun_password_length', 'whitelisted_special_characters')
            .reduce(function(obj, rec) {
                obj.size = rec.minimun_password_length;
                obj.chars = rec.whitelisted_special_characters;
                return obj;
            }, {});

        chars.push(policy.chars);
        chars = chars.join('');
        size = policy.size || size;

        while (password.length <= size) {
            var character = chars[Math.floor(Math.random() * chars.length)];
            if (character == '$' || character == '%' || character == '^' || character == '&') {
                continue; //skip these characters
            }
            password += character;
        }
        
        return password;
    },
    
    /**
     * Request demo infrastructure from tryaiinabox.com
     * @param {string} username - MID user username
     * @param {string} password - MID user password
     * @returns {Object} Result object with status and message
     */
    requestDemoInfra: function(username, password) {
        // first lets "down" the current midserver
        var eccAgent = GlideRecord('ecc_agent');
        eccAgent.addQuery('name', 'aiinabox-mid');
        eccAgent.query();
        if (eccAgent.next()) {
            eccAgent.deleteRecord();
        }
        
        var host = 'https://tryaiinabox.com/';
        var url = host + '.redwood/functions/requestDemoInfra';
        
        var instanceName = gs.getProperty('instance_name');
        
        var body = {
            midUserName: username,
            midPassword: password,
            instance: instanceName + '.service-now.com'
        };
        
        var restMessage = new sn_ws.RESTMessageV2();
        restMessage.setHttpMethod('post');
        restMessage.setEndpoint(url);
        restMessage.setRequestHeader('Content-type', 'application/json');
        restMessage.setRequestBody(JSON.stringify(body));
        
        var response = restMessage.execute();
        
        var error = response.haveError();
        var statusCode = response.getStatusCode();
        var responseBody = response.getBody();
        gs.info("  - Status Code: " + statusCode);
        gs.info("  - Has Error: " + error);
        gs.info("  - Response Body: " + (responseBody || 'EMPTY'));
        
        if (error) {
            var errorCode = response.getErrorCode();
            var errorMsg = response.getErrorMessage();
            
            gs.error("ReqInfraAIAB: Request failed:");
            gs.error("  - Error Code: " + errorCode);
            gs.error("  - Error Message: " + errorMsg);
            gs.addErrorMessage(errorMsg);
            
            return {
                status: "error",
                message: errorMsg
            };
        } else {
            gs.info("ReqInfraAIAB: Request successful - Status Code: " + statusCode);
            return {
                status: statusCode,
                message: "Request recieved, this will take a 3-5 minutes to process. Monitor the mid server list for the new mid server."
            };
        }
    },
    
    /**
     * Setup properties for serverful (MID server) deployment
     */
    setupServerfulProperties: function() {
        gs.setProperty('ai_in_a_box.config.server.aiab.url', 'http://172.17.0.1:3333');
        gs.setProperty('ai_in_a_box.config.midserver.enabled', 'true');
        gs.setProperty('ai_in_a_box.config.midserver', 'aiinabox-mid');
    },
    
    /**
     * Setup properties for serverless (direct HTTPS) deployment
     */
    setupServerlessProperties: function() {
        gs.setProperty('ai_in_a_box.config.server.aiab.url', 'https://2025-08-30-azure-aiab.azurewebsites.net');
        gs.setProperty('ai_in_a_box.config.midserver.enabled', 'false');
        gs.setProperty('ai_in_a_box.config.midserver', '');
    },
    
    type: 'ReqInfraAIAB'
};
export default {
  "sys_id": "1adeffed838f36504d4fccb6feaad346",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "name": "ReqInfraAIAB",
  },
  "script": ReqInfraAIAB,
};
