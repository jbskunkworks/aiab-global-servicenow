function onChange(control, oldValue, newValue, isLoading) {
    if (isLoading || !newValue) {
        return;
    }

    // Clear any previous error messages
    g_form.hideFieldMsg('u_parameters', true);

    try {
        var parsed = JSON.parse(newValue);
        var formatted = JSON.stringify(parsed, null, 2);
        
        // Only update if formatting changed something
        if (formatted !== newValue) {
            g_form.setValue('u_parameters', formatted);
            g_form.showFieldMsg('u_parameters', 'JSON formatted successfully', 'info');
        }
    } catch (e) {
        var errorMsg = parseJsonError(newValue, e);
        g_form.showFieldMsg('u_parameters', errorMsg, 'error');
    }
}

function parseJsonError(jsonString, error) {
    var msg = error.message || 'Unknown error';
    
    // Try to extract position from error message
    // Common formats: "at position 42", "at line 3 column 5"
    var posMatch = msg.match(/position\s+(\d+)/i);
    var lineColMatch = msg.match(/line\s+(\d+).*column\s+(\d+)/i);
    
    if (posMatch) {
        var pos = parseInt(posMatch[1], 10);
        var context = getErrorContext(jsonString, pos);
        return 'Invalid JSON at position ' + pos + ': ' + context.description + '\n' + context.snippet;
    } else if (lineColMatch) {
        var line = parseInt(lineColMatch[1], 10);
        var col = parseInt(lineColMatch[2], 10);
        return 'Invalid JSON at line ' + line + ', column ' + col + ': ' + msg;
    }
    
    // Fallback: try to find common issues
    var hint = detectCommonIssues(jsonString);
    if (hint) {
        return 'Invalid JSON: ' + hint;
    }
    
    return 'Invalid JSON: ' + msg;
}

function getErrorContext(str, position) {
    var start = Math.max(0, position - 20);
    var end = Math.min(str.length, position + 20);
    var before = str.substring(start, position);
    var after = str.substring(position, end);
    var pointer = (start > 0 ? '...' : '') + before + ' >>> HERE >>> ' + after + (end < str.length ? '...' : '');
    
    // Try to describe what's wrong
    var charAtPos = str.charAt(position) || 'END OF INPUT';
    var description = 'Unexpected character: "' + charAtPos + '"';
    
    return {
        snippet: pointer,
        description: description
    };
}

function detectCommonIssues(jsonString) {
    var trimmed = jsonString.trim();
    
    // Check if it starts correctly
    if (trimmed && trimmed[0] !== '{' && trimmed[0] !== '[') {
        return 'JSON must start with { or [';
    }
    
    // Check for trailing commas (common mistake)
    if (/,\s*[}\]]/.test(jsonString)) {
        return 'Trailing comma detected - remove comma before } or ]';
    }
    
    // Check for single quotes (common mistake)
    if (/'[^']*'\s*:/.test(jsonString)) {
        return 'Use double quotes (") not single quotes (\') for property names';
    }
    
    // Check for unquoted keys
    if (/[{,]\s*[a-zA-Z_][a-zA-Z0-9_]*\s*:/.test(jsonString)) {
        var match = jsonString.match(/[{,]\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*:/);
        if (match && !/'"/.test(jsonString.charAt(jsonString.indexOf(match[1]) - 1))) {
            return 'Property names must be quoted: "' + match[1] + '" not ' + match[1];
        }
    }
    
    // Count brackets
    var openBraces = (jsonString.match(/{/g) || []).length;
    var closeBraces = (jsonString.match(/}/g) || []).length;
    var openBrackets = (jsonString.match(/\[/g) || []).length;
    var closeBrackets = (jsonString.match(/\]/g) || []).length;
    
    if (openBraces > closeBraces) {
        return 'Missing closing brace } - found ' + openBraces + ' open and ' + closeBraces + ' close';
    } else if (closeBraces > openBraces) {
        return 'Extra closing brace } - found ' + openBraces + ' open and ' + closeBraces + ' close';
    }
    
    if (openBrackets > closeBrackets) {
        return 'Missing closing bracket ] - found ' + openBrackets + ' open and ' + closeBrackets + ' close';
    } else if (closeBrackets > openBrackets) {
        return 'Extra closing bracket ] - found ' + openBrackets + ' open and ' + closeBrackets + ' close';
    }
    
    return null;
}
export default {
  "sys_id": "ca40115d838b72504d4fccb6feaad380",
  "table": "sys_script_client",
  "fields": {
    "description": `Validates that u_parameters contains valid JSON and formats it on change. Shows error message if JSON is invalid.`,
    "field": "u_parameters",
    "isolate_script": "true",
    "name": "Validate and Format Parameters JSON",
    "table": "u_ai_tool",
    "type": "onChange",
  },
  "script": onChange,
};
