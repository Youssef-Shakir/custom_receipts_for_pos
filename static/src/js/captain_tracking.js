/** @odoo-module */
import { patch } from "@web/core/utils/patch";
import { PosStore } from "@point_of_sale/app/store/pos_store";

patch(PosStore.prototype, {
    /**
     * Stamp every new order line with the name of whoever is currently
     * logged in at the terminal. Unlike order.user_id/employee_id (which
     * gets overwritten whenever a different cashier touches the order),
     * this is set once per line and never changed, so the receipt can
     * later list every distinct "captain" who added items to the bill.
     */
    addLineToCurrentOrder(vals, opts = {}, configure = true) {
        const captainName = this.cashier?.name || this.user?.name || "";
        return super.addLineToCurrentOrder(
            { ...vals, captain_name: captainName },
            opts,
            configure
        );
    },
});
