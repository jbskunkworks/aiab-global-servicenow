export default {
  "sys_id": "e08cdf21c3561e10594e12f1b401317c",
  "table": "sys_properties",
  "fields": {
    "choices": "http://host.docker.internal:3333 #windows docker\r\nhttp://172.17.0.1:3333 #linux docker\r\nhttps://aiab-dev.azurewebsites.net\r\nhttps://aiab-test.azurewebsites.net\r\nhttps://dev.getaiinabox.com\r\n",
    "description": "The endpoint for the AI In A Box Server.  Default port is 3333.  This needs to be accessible from the server in property, `ai_in_a_box.config.midserver`.<br/>\r\nThis needs to be the full url, e.g. <b>http://0.0.0.0:3333</b><br/>\r\n<br/>\r\nDepending on if you're trying out serverless of serverful use these setting to try it out.<br/>\r\nWith Demo Midserver: http://172.17.0.1:3333<br/>\r\nWIth Serverless: https://aiab-dev.azurewebsites.net or https://aiab-test.azurewebsites.net<br/>\r\nWith Serverful: https://dev.getaiinabox.com\r\n\r\nDO NOT INCLUDE A TRAILING SLASH\r\n",
    "ignore_cache": "true",
    "name": "ai_in_a_box.config.server.aiab.url",
    "value": "https://dev.getaiinabox.com",
  },
};
