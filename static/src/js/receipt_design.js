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
                captains: this.getCaptainsForTable(table),
                cashierName: this.getCashierName(currentOrder, receipt),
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
            captains: this.getCaptainsForTable(table),
            cashierName: this.getCashierName(this.props.data, this.props.data),
        };
    },
    getCashierName(order, receipt) {
        if (order && order.employee_id && order.employee_id.name) {
            return order.employee_id.name;
        }
        if (order && order.user_id && order.user_id.name) {
            return order.user_id.name;
        }
        if (receipt && receipt.headerData && receipt.headerData.cashier) {
            return receipt.headerData.cashier;
        }
        return "";
    },
    getCaptainsForTable(table) {
        if (!table || !this.pos.models["pos.order"]) {
            return [];
        }
        const session = this.pos.session;
        const names = new Set();
        for (const order of this.pos.models["pos.order"].getAll()) {
            if (!order.table_id || order.table_id.id !== table.id) {
                continue;
            }
            if (session && (!order.session_id || order.session_id.id !== session.id)) {
                continue;
            }
            const name = (order.employee_id && order.employee_id.name) ||
                (order.user_id && order.user_id.name);
            if (name) {
                names.add(name);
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
