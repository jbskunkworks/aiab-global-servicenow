export default {
  "sys_id": "58acdfedc3161e10594e12f1b4013162",
  "table": "sys_properties",
  "fields": {
    "choices": "http://host.docker.internal:8000/v1 #windows docker\r\nhttp://172.17.0.1:8000/v1 #linux docker\r\n",
    "description": "The endpoint for the Large Language Model Server. Default port is 8000. This needs to support an OpenAI Compliant API for this to work.<br/>\r\n<br/>\r\nThis needs to be the full url, e.g. <b>http://0.0.0.0:8000/v1</b>\r\n<br/>\r\n<br/>If this is on a PDI and you're trying this out, set this to <b>http://172.17.0.1:8000/v1</b>\r\nOpenAI is https://api.openai.com/v1",
    "ignore_cache": "true",
    "name": "ai_in_a_box.config.server.llm.url",
    "value": "https://api.deepseek.com",
  },
};
