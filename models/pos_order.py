# -*- coding: utf-8 -*-
from odoo import api, fields, models


class PosOrderLine(models.Model):
    """Tracks which cashier/employee added each order line, so the
    receipt can list every 'captain' who served a table, not just the
    last person to touch the order."""
    _inherit = 'pos.order.line'

    captain_name = fields.Char(
        string='Captain',
        help='Name of the cashier/employee who added this line to the order')

    @api.model
    def _load_pos_data_fields(self, config_id):
        """Load the captain_name field into POS."""
        fields_list = super()._load_pos_data_fields(config_id)
        fields_list.append('captain_name')
        return fields_list
