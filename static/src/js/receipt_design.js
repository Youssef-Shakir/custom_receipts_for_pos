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
            return {
                data: this.props.data,
                order: currentOrder,
                receipt: receipt,
                orderlines: this.props.data.orderlines,
                paymentlines: receipt.paymentlines
            };
        }
        // Fallback for reprints when no current order
        return {
            data: this.props.data,
            order: this.props.data,
            receipt: this.props.data,
            orderlines: this.props.data.orderlines,
            paymentlines: this.props.data.paymentlines
        };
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
