(function(args, userId) {
	var instanceLink = "https://" + gs.getProperty("instance_name") + ".service-now.com";
	if (typeof args.limit == "undefined") args.limit = 3;
    if (typeof args.query == "undefined") return {
        error: "No query included"
    };
    var itemGR = new GlideRecordSecure("sc_cat_item");
    itemGR.addQuery("active", true);
    itemGR.addQuery('IR_AND_OR_QUERY', args.query);
    if (args.category) {
        var catGR = new GlideRecordSecure("sc_category");
        catGR.addQuery("title", "CONTAINS", args.category);
        catGR.setLimit(1);
        catGR.query();
        if (catGR.next()) {
			itemGR.addQuery("category", catGR.getUniqueValue());
		}
    }

    var limit = Number(args.limit);
    if (!isFinite(limit) || limit % 1 !== 0 || limit < 1 || limit > 10) return {error:'limit must be 1..10'};
    if (args.portal_suffix && !/^[a-zA-Z0-9_-]{1,40}$/.test(args.portal_suffix)) return {error:'Invalid portal suffix'};
    itemGR.setLimit(limit);
    itemGR.query();

    var items = [];
    while (itemGR.next()) {
        if (!itemGR.canRead() || !itemGR.getElement('name').canRead() || !itemGR.getElement('short_description').canRead() || !itemGR.getElement('category').canRead()) continue;
		var link = false;
		var sysid = itemGR.getValue("sys_id");
		if(args.portal_suffix){
			link = instanceLink + "/" + args.portal_suffix + "?id=sc_cat_item&sys_id=" + sysid;
		} else {
			link = instanceLink + "/now/nav/ui/classic/params/target/com.glideapp.servicecatalog_cat_item_view.do?v=1&sysparm_id=" + sysid;
		}
	
        items.push({
            name: itemGR.name + "",
            short_description: itemGR.short_description + "",
            category: itemGR.getDisplayValue("category"),
			link: link
        });
    }

    if (items.length === 0) return { found: false, message: "No catalog items found" };
    return { found: true, count: items.length, items: items };
})(args, userId);