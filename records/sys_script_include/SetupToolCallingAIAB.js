var SetupToolCallingAIAB = Class.create();
SetupToolCallingAIAB.prototype = Object.extendsObject(AbstractAjaxProcessor, {
    initialize: function() {},
    
    // Simple test method to verify connectivity
    testConnection: function() {
        return JSON.stringify(this._testConnectionStep());
    },
    
    getStatus: function() {
        var result = {
            userExists: false,
            userHasAdminRole: false,
            propertySet: false,
            propertyValid: false,
            canSetup: false
        };
        
        try {
            var userGR = new GlideRecord('sys_user');
            userGR.addQuery('user_name', 'aiab_service');
            userGR.addQuery('active', true);
            userGR.setLimit(1);
            userGR.query();
            
            if (userGR.next()) {
                result.userExists = true;
                result.userSysId = userGR.sys_id.toString();
                
                var roleGR = new GlideRecord('sys_user_has_role');
                roleGR.addQuery('user', userGR.sys_id);
                roleGR.addQuery('role.name', 'admin');
                roleGR.setLimit(1);
                roleGR.query();
                result.userHasAdminRole = roleGR.hasNext();
            }
            
            var propValue = gs.getProperty('ai_in_a_box.config.server.callback.auth', '');
            result.propertySet = (propValue != '');
            result.propertyValid = (propValue.indexOf(':') > 0);
            result.canSetup = (!result.userExists) || (!result.userHasAdminRole || !result.propertyValid);
            
        } catch (e) {
            result.error = e.message;
        }
        
        return JSON.stringify(result);
    },
    
    runStep: function() {
        if (!gs.hasRole('admin')) return JSON.stringify({success:false,message:'Admin role required'});
        var stepNum = this.getParameter('sysparm_step');
        var result = { success: false, message: '' };
        
        gs.info('SetupToolCallingAIAB.runStep called with step: ' + stepNum);
        
        // Convert to number
        stepNum = parseInt(String(stepNum), 10);
        
        if (isNaN(stepNum)) {
            result.success = false;
            result.message = 'Invalid step parameter: ' + this.getParameter('sysparm_step');
            gs.error('SetupToolCallingAIAB: Invalid step parameter');
            return JSON.stringify(result);
        }
        
        try {
            switch(stepNum) {
                case 1:
                    result = this._createServiceAccount();
                    break;
                case 2:
                    result = this._grantAdminRole();
                    break;
                case 3:
                    result = this._setAuthProperty();
                    break;
                case 4:
                    result = this._testConnectionStep();
                    break;
                default:
                    result.success = false;
                    result.message = 'Invalid step number: ' + stepNum;
            }
        } catch (e) {
            result.success = false;
            result.message = 'Error in step ' + stepNum + ': ' + e.message;
            gs.error('SetupToolCallingAIAB.runStep error: ' + e.message);
        }
        
        gs.info('SetupToolCallingAIAB.runStep returning: ' + JSON.stringify(result));
        return JSON.stringify(result);
    },
    
    verifyStep: function() {
        if (!gs.hasRole('admin')) return JSON.stringify({success:false,message:'Admin role required'});
        var stepNum = this.getParameter('sysparm_step');
        var result = { valid: false, message: '' };
        
        // Convert to number
        stepNum = parseInt(String(stepNum), 10);
        
        if (isNaN(stepNum)) {
            result.valid = false;
            result.message = 'Invalid step parameter: ' + this.getParameter('sysparm_step');
            return JSON.stringify(result);
        }
        
        try {
            switch(stepNum) {
                case 1:
                    var userGR = new GlideRecord('sys_user');
                    userGR.addQuery('user_name', 'aiab_service');
                    userGR.addQuery('active', true);
                    userGR.setLimit(1);
                    userGR.query();
                    result.valid = userGR.hasNext();
                    result.message = result.valid ? 'Service account exists' : 'Service account not found';
                    break;
                case 2:
                    var userGR2 = new GlideRecord('sys_user');
                    userGR2.addQuery('user_name', 'aiab_service');
                    userGR2.addQuery('active', true);
                    userGR2.setLimit(1);
                    userGR2.query();
                    if (userGR2.next()) {
                        var roleGR = new GlideRecord('sys_user_has_role');
                        roleGR.addQuery('user', userGR2.sys_id);
                        roleGR.addQuery('role.name', 'admin');
                        roleGR.setLimit(1);
                        roleGR.query();
                        result.valid = roleGR.hasNext();
                        result.message = result.valid ? 'Admin role assigned' : 'Admin role not assigned';
                    } else {
                        result.valid = false;
                        result.message = 'Service account not found';
                    }
                    break;
                case 3:
                    var propValue = gs.getProperty('ai_in_a_box.config.server.callback.auth', '');
                    result.valid = (propValue.indexOf(':') > 0);
                    result.message = result.valid ? 'Property is set correctly' : 'Property not set or invalid format';
                    break;
                case 4:
                    var testResult = this._testConnectionStep();
                    result.valid = testResult.success;
                    result.message = testResult.message;
                    break;
                default:
                    result.valid = false;
                    result.message = 'Invalid step number: ' + stepNum;
            }
        } catch (e) {
            result.valid = false;
            result.message = 'Error verifying step ' + stepNum + ': ' + e.message;
            gs.error('SetupToolCallingAIAB.verifyStep error: ' + e.message);
        }
        
        return JSON.stringify(result);
    },
    
    _createServiceAccount: function() {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        try {
            var userGR = new GlideRecord('sys_user');
            userGR.addQuery('user_name','aiab_service');userGR.setLimit(1);userGR.query();
            if (userGR.next()) {
                // Reruns are strictly read-only for an existing account.
                return this._verifyExistingServiceAccount(userGR);
            }
            if (gs.getProperty('ai_in_a_box.config.server.callback.auth','')) {
                return {success:false,code:'ACCOUNT_AUTH_INCONSISTENT',changed:false,message:'Saved callback credentials exist but the service account is missing. Nothing changed; authorized manual recovery is required.'};
            }
            var password = this._generatePassword();
            userGR = new GlideRecord('sys_user');userGR.newRecord();
            userGR.setValue('user_name','aiab_service');
            userGR.user_password.setDisplayValue(password);
            userGR.setValue('active',true);userGR.setValue('first_name','AIAB');userGR.setValue('last_name','Service');
            userGR.setValue('identity_type','machine');userGR.setValue('web_service_access_only',true);
            var userId = userGR.insert();
            if (!userId) return {success:false,changed:false,message:'Failed to create service account.'};
            // Save the same new password once. Later steps never rotate it.
            try {
                gs.setProperty('ai_in_a_box.config.server.callback.auth','aiab_service:'+password);
                if (gs.getProperty('ai_in_a_box.config.server.callback.auth','') !== 'aiab_service:'+password) throw 'Property not persisted';
            } catch (propertyError) {
                return {success:false,code:'NEW_ACCOUNT_AUTH_NOT_SAVED',changed:true,created:true,message:'Service account was created but callback credentials could not be saved. No reset was attempted; authorized manual recovery is required.'};
            }
            return {success:true,changed:true,created:true,message:'Created service account and saved callback authentication. Complete the role and connection steps.'};
        } catch (e) {
            return {success:false,code:'ACCOUNT_CHECK_FAILED',message:'Service account setup could not complete. Existing credentials were not reset.'};
        }
    },

    _verifyExistingServiceAccount: function(userGR) {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        var active=userGR.getValue('active'),locked=userGR.getValue('locked_out'),webOnly=userGR.getValue('web_service_access_only');
        if ((active!=='1'&&active!=='true') || locked==='1' || locked==='true' || userGR.getValue('identity_type')!=='machine' || (webOnly!=='1'&&webOnly!=='true')) {
            return {success:false,code:'EXISTING_ACCOUNT_NOT_READY',changed:false,message:'Existing service account state is not ready for web services. Nothing changed; review its active, locked, machine and web-service-only settings.'};
        }
        var auth=gs.getProperty('ai_in_a_box.config.server.callback.auth',''),separator=auth.indexOf(':');
        if (separator<1 || auth.substring(0,separator)!=='aiab_service' || !auth.substring(separator+1)) {
            return {success:false,code:'EXISTING_AUTH_MISSING_OR_MISMATCHED',changed:false,message:'Existing account has missing or mismatched callback credentials. Nothing changed; authorized manual recovery is required.'};
        }
        var connection=this._testConnectionStep();
        if (!connection.success) return {success:false,code:'EXISTING_AUTH_UNVERIFIED',changed:false,message:'Existing callback credentials could not be verified. Nothing was reset. '+connection.message};
        return {success:true,reused:true,changed:false,message:'Existing service account and callback authentication verified; unchanged.'};
    },

    _grantAdminRole: function() {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        var result = { success: false, message: '' };
        try {
            var adminRoleGR = new GlideRecord('sys_user_role');
            adminRoleGR.addQuery('name', 'admin');
            adminRoleGR.setLimit(1);
            adminRoleGR.query();
            
            if (!adminRoleGR.next()) {
                result.success = false;
                result.message = 'Admin role not found in system';
                return result;
            }
            
            var userGR = new GlideRecord('sys_user');
            userGR.addQuery('user_name', 'aiab_service');
            userGR.addQuery('active', true);
            userGR.setLimit(1);
            userGR.query();
            
            if (!userGR.next()) {
                result.success = false;
                result.message = 'Service account not found. Create it first.';
                return result;
            }
            
            var userId = userGR.sys_id.toString();
            var adminRoleId = adminRoleGR.sys_id.toString();
            
            var existingRoleGR = new GlideRecord('sys_user_has_role');
            existingRoleGR.addQuery('user', userId);
            existingRoleGR.addQuery('role', adminRoleId);
            existingRoleGR.setLimit(1);
            existingRoleGR.query();
            
            if (existingRoleGR.hasNext()) {
                result.success = true;
                result.message = 'Admin role already assigned';
            } else {
                var roleGR = new GlideRecord('sys_user_has_role');
                roleGR.newRecord();
                roleGR.setValue('user', userId);
                roleGR.setValue('role', adminRoleId);
                var inserted = roleGR.insert();
                
                if (inserted) {
                    result.success = true;
                    result.message = 'Admin role assigned successfully';
                } else {
                    result.success = false;
                    result.message = 'Failed to assign admin role';
                }
            }
        } catch (e) {
            result.success = false;
            result.message = 'Error: ' + e.message;
            gs.error('SetupToolCallingAIAB._grantAdminRole error: ' + e.message);
        }
        return result;
    },
    
    _setAuthProperty: function() {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        var userGR=new GlideRecord('sys_user');userGR.addQuery('user_name','aiab_service');userGR.setLimit(1);userGR.query();
        if (!userGR.next()) return {success:false,changed:false,code:'SERVICE_ACCOUNT_MISSING',message:'Service account not found. Run the create step first; no credentials were changed.'};
        // Retained legacy step name; verification only for existing accounts.
        return this._verifyExistingServiceAccount(userGR);
    },

    _testConnectionStep: function() {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        var result = { success: false, message: '' };
        try {
            var authValue = gs.getProperty('ai_in_a_box.config.server.callback.auth', '');
            var separator=authValue.indexOf(':');
            if (separator<1 || authValue.substring(0,separator)!=='aiab_service' || !authValue.substring(separator+1)) {
                result.success = false;
                result.message = 'Auth property not set or invalid format';
                return result;
            }
            
            var instanceUrl = gs.getProperty('glide.servlet.uri', '');
            if (!instanceUrl) {
                instanceUrl = 'https://' + gs.getProperty('instance_name') + '.service-now.com/';
            }
            
            var testEndpoint = instanceUrl + 'api/now/table/sys_user?sysparm_query=user_name=aiab_service&sysparm_limit=1&sysparm_fields=user_name';
            var restMessage = new sn_ws.RESTMessageV2();
            restMessage.setHttpMethod('GET');
            restMessage.setHttpTimeout(10000);
            restMessage.setEndpoint(testEndpoint);
            restMessage.setRequestHeader('Accept', 'application/json');
            restMessage.setRequestHeader('Authorization', 'Basic ' + GlideStringUtil.base64Encode(authValue));
            var response = restMessage.execute();
            var statusCode = response.getStatusCode();
            
            if (statusCode == 200) {
                var payload;try{payload=JSON.parse(response.getBody());}catch(parseError){payload=null;}
                var matched=payload&&Array.isArray(payload.result)&&payload.result.length===1&&payload.result[0].user_name==='aiab_service';
                result.success = !!matched;
                result.message = matched ? 'Connection test passed' : 'Connection returned an unexpected account response; credentials were not changed';
            } else if (statusCode == 401) {
                result.success = false;
                result.message = 'Authentication failed (HTTP 401); existing credentials were not changed';
            } else {
                result.success = false;
                result.message = 'Connection test failed (HTTP ' + statusCode + ')';
            }
        } catch (e) {
            result.success = false;
            result.message = 'Connection test could not complete; existing credentials were not changed';
        }
        return result;
    },
    
    _verifyUnattendedRead: function() {
        if (!gs.hasRole('admin')) return {success:false,message:'Admin role required'};
        if (gs.getProperty('ai_in_a_box.feature.execution.service_read.enabled','false')!=='true') return {success:false,message:'Native unattended read is disabled. Interactive browser chat remains available.'};
        var auth=String(gs.getProperty('ai_in_a_box.config.server.callback.auth','')),sep=auth.indexOf(':');
        if(sep<1||auth.substring(0,sep)!=='aiab_service')return {success:false,message:'Machine authentication is not configured; no credentials changed.'};
        try {
            var id='verify_'+gs.generateGUID(),r=new sn_ws.RESTMessageV2();
            r.setEndpoint('https://dev366743.service-now.com/api/8821/ai_in_a_box_partials/execution/read');
            r.setHttpMethod('POST');r.setHttpTimeout(10000);r.setBasicAuth(auth.substring(0,sep),auth.substring(sep+1));
            r.setRequestHeader('Content-Type','application/json');r.setRequestHeader('Accept','application/json');
            r.setRequestBody(JSON.stringify({protocol:1,request_id:id,chat_id:'00000000000000000000000000000000',tool_name:'read_incident',arguments:{sys_id:'0c5f3cece1b12010f877971dea0b1449'},mode:'service_account'}));
            var response=r.execute(),code=response.getStatusCode();
            if(code!==200)return {success:false,httpStatus:code,message:code===401?'Machine authentication rejected (HTTP 401).':code===403?'Machine identity or incident permissions rejected (HTTP 403).':'Native service read unavailable (HTTP '+code+').'};
            var ack=JSON.parse(response.getBody()).result;
            var ok=ack&&ack.request_id===id&&ack.mode==='service_account'&&ack.record&&ack.record.sys_id==='0c5f3cece1b12010f877971dea0b1449';
            return {success:!!ok,httpStatus:code,message:ok?'Native HTTP read passed as aiab_service (machine, web-service-only; existing admin privileges). Incident INC0008001 readable. No model tokens used. This checks native access, not backend scheduling readiness.':'Native read acknowledgment did not match; unattended access is unverified.'};
        } catch(e) {return {success:false,message:'Native service HTTP check could not complete; credentials were not changed.'};}
    },

    _generatePassword: function() {
        return GlideSecureRandomUtil.getSecureRandomString(32);
    },

    type: 'SetupToolCallingAIAB'
});
export default {
  "sys_id": "4af5f59e838b7a504d4fccb6feaad36d",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "caller_access": "1",
    "client_callable": "true",
    "description": "One-click setup for AI In A Box tool calling authentication",
    "name": "SetupToolCallingAIAB",
  },
  "script": SetupToolCallingAIAB,
};
