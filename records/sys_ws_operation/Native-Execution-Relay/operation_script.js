(function process(request,response){
 var token=String(request.getHeader('X-UserToken')||'');
 if(!token||token!==String(gs.getSession().getSessionToken())){response.setStatus(403);return {success:false,error:'Native CSRF verification required'};}
 var result=new ExecutionRelayAIAB().run(request.body&&request.body.data,true);
 if(!result.success)response.setStatus(result.status||400);
 return result;
})(request,response);
