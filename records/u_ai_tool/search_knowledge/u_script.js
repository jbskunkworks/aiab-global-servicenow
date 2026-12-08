(function(args, userId) {
    var instanceLink = "https://" + gs.getProperty("instance_name") + ".service-now.com";
    if (typeof args.limit == "undefined") args.limit = 3;
    if (typeof args.query == "undefined") return {
        error: "No query included"
    };

    var kbGR = new GlideRecordSecure("kb_knowledge");
    kbGR.addQuery("workflow_state", "published");
    kbGR.addQuery('IR_AND_OR_QUERY', args.query);

    if (args.category) {
        var catGR = new GlideRecordSecure("kb_category");
        catGR.addQuery("label", "CONTAINS", args.category);
        catGR.setLimit(1);
        catGR.query();
        if (catGR.next()) {
            kbGR.addQuery("kb_category", catGR.getUniqueValue());
        }
    }

    kbGR.orderByDesc("sys_view_count");
    var limit = Number(args.limit);
    if (!isFinite(limit) || limit % 1 !== 0 || limit < 1 || limit > 10) return {error:'limit must be 1..10'};
    if (args.published_recently) kbGR.addQuery('published','>=',gs.daysAgoStart(30));
    kbGR.setLimit(limit);
    kbGR.query();

    var articles = [];
    while (kbGR.next()) {
        if (!kbGR.canRead() || !kbGR.getElement('text').canRead() || !kbGR.getElement('number').canRead() || !kbGR.getElement('short_description').canRead() || !kbGR.getElement('kb_category').canRead() || !kbGR.getElement('sys_view_count').canRead()) continue;
        var text = kbGR.getValue("text");
        var markdown = new global.UtilAIAB().htmlToMarkdown(text);
        // let start at the first instance of the text
        var pos = markdown.toLowerCase().indexOf(String(args.query).toLowerCase());
        if (pos >= 0) markdown = markdown.substring(pos);
        articles.push({
            number: kbGR.getValue("number"),
            link: instanceLink + "/kb_view.do?sys_kb_id=" + kbGR.getValue('sys_id'),
            title: kbGR.getValue("short_description"),
            category: kbGR.getDisplayValue("kb_category"),
            views: kbGR.getValue("sys_view_count"),
            excerpt: markdown.substring(0, 200) + "..."
        });
    }

    if (articles.length === 0) return {
        found: false,
        message: "No knowledge articles found " + instanceLink + '/kb_knowledge_list.do?sysparm_query=' + kbGR.getEncodedQuery()
    };
    return {
        found: true,
        count: articles.length,
        articles: articles
    };
})(args, userId);