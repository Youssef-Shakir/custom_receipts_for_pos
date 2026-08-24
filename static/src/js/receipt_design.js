/** @odoo-module */
import { OrderReceipt } from "@point_of_sale/app/screens/receipt_screen/receipt/order_receipt";
import { patch } from "@web/core/utils/patch";
import { useState, Component, xml } from "@odoo/owl";
import { useService } from "@web/core/utils/hooks";

patch(OrderReceipt.prototype, {
    setup(){
        super.setup();
        this.state = useState({
            template: true,
        })
        this.pos = useState(useService("pos"));
    },
    get templateProps() {
        const currentOrder = this.pos.get_order();
        const cashierName = this.pos.cashier?.name || this.pos.user?.name || "";
        // Use current order if available, otherwise fall back to props.data
        if (currentOrder) {
            const receipt = currentOrder.export_for_printing();
            const table = currentOrder.table_id || null;
            return {
                data: this.props.data,
                order: currentOrder,
                receipt: receipt,
                orderlines: this.props.data.orderlines,
                paymentlines: receipt.paymentlines,
                table: table,
                captains: this.getCaptains(currentOrder, null),
                cashierName: cashierName,
            };
        }
        // Fallback for reprints when no current order
        const table = this.props.data.table_id || null;
        return {
            data: this.props.data,
            order: this.props.data,
            receipt: this.props.data,
            orderlines: this.props.data.orderlines,
            paymentlines: this.props.data.paymentlines,
            table: table,
            captains: this.getCaptains(null, this.props.data.id),
            cashierName: cashierName,
        };
    },
    /**
     * Every order line is stamped with `captain_name` when it's added
     * (see captain_tracking.js), so this returns the distinct set of
     * everyone who added at least one item to the order — regardless of
     * who happens to be printing the receipt right now.
     */
    getCaptains(order, fallbackOrderId) {
        const names = new Set();
        if (order && order.lines) {
            for (const line of order.lines) {
                if (line.captain_name) {
                    names.add(line.captain_name);
                }
            }
        } else if (fallbackOrderId && this.pos.models["pos.order.line"]) {
            for (const line of this.pos.models["pos.order.line"].getAll()) {
                if (line.order_id && line.order_id.id === fallbackOrderId && line.captain_name) {
                    names.add(line.captain_name);
                }
            }
        }
        return Array.from(names);
    },
    get templateComponent() {
        var mainRef = this;
        return class extends Component {
            setup() {}
            static template = xml`${mainRef.pos.config.design_receipt}`
        };
    },
    get isTrue() {
        return this.env.services.pos.config.is_custom_receipt;
    }
});
