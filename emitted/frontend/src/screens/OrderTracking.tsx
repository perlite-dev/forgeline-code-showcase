import React, { useMemo } from 'react';
import { PerliteSignalProvider, usePerliteSignal } from '../context/PerliteSignalContext';
import { useToast } from '../context/PerliteToastContext';
import { usePerliteEntityStore } from '../hooks/usePerliteEntityStore';
import { useOrderTrackingActions } from './OrderTracking.actions';
import { filterScreenRows } from '../utils/screenRowFilter';
import { useViewportMode, ResponsiveLayoutSplit, ResponsiveMasterDetailSplit } from '../panels/responsive';
import { GridPanel } from '../panels/GridPanel';
import { PanelErrorBoundary } from '../components/PanelErrorBoundary';

export interface OrderTrackingProps {
  theme?: string;
  density?: 'comfortable' | 'compact' | 'dense' | 'tablet';
  userPermissions?: string[];
}

function OrderTrackingView(props: OrderTrackingProps) {
  const { signals: _rawSignals, emitSignal } = usePerliteSignal();
  const signals = _rawSignals as Record<string, any>;
  const { isMobile, isStacked } = useViewportMode();
  const toast = useToast();
  const userPermissions = props.userPermissions;
  const { dataStore, isLoading, error, refreshAll, mutateRecord, deleteRecord, executeEntityFunction } = usePerliteEntityStore(["Order","OrderLine","Shipment"]);

  React.useEffect(() => {
    if (signals['refreshScreen']) {
      refreshAll();
    }
  }, [signals['refreshScreen']]);

  const orderRows = useMemo(() => dataStore['Order'] || [], [dataStore['Order']]);
  const orderLineRows = useMemo(() => dataStore['OrderLine'] || [], [dataStore['OrderLine']]);
  const shipmentRows = useMemo(() => dataStore['Shipment'] || [], [dataStore['Shipment']]);

  const {
    handlePaneOrderLinesGridReorderSelectedToBasket,
  } = useOrderTrackingActions({
    dataStore,
    signals,
    emitSignal,
    mutateRecord,
    deleteRecord,
    executeEntityFunction,
    toast,
  });

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div className="spinner" />
          <span>Loading OrderTracking...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="perlite-screen-root" data-density={props.density || "comfortable"} data-viewport={isMobile ? 'mobile' : undefined} data-stacked={isStacked ? 'true' : undefined} style={{ display: 'flex', flexDirection: 'column', height: isStacked ? 'auto' : '100%', minHeight: isStacked ? '100%' : undefined, width: '100%', overflow: isStacked ? 'visible' : 'hidden', backgroundColor: 'var(--bg-app)', position: 'relative' }}>
      {/* Screen Layout Tree */}
      <div style={{ display: 'flex', flex: isStacked ? '0 0 auto' : 1, flexDirection: 'column', minHeight: 0, overflow: isStacked ? 'visible' : 'hidden', gap: 'var(--density-gap-md, 12px)' }}>
        <ResponsiveMasterDetailSplit
      direction="row"
      desktopStyle={{ flex: 1 }}
      masterTitle={"Branch Orders & ERP Status"}
      detailTitle={"Order Lines"}
      couplingSignals={["selectTrackedOrder"]}
      signals={signals}
      masterPane={<PanelErrorBoundary title="Branch Orders & ERP Status" basePanel="GridPanel" resetKey={signals['selectRecord']}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <GridPanel
        title="Branch Orders & ERP Status"
        columns={[{"accessor":"orderNumber","format":"text","header":"Order #","id":"col_trk_ord_num","width":"130px"},{"accessor":"orderStatus","format":"badge","header":"Status","id":"col_trk_ord_status","width":"125px"},{"accessor":"totalLines","format":"number","header":"Lines","id":"col_trk_ord_lines","width":"70px"},{"accessor":"totalUnits","format":"number","header":"Units","id":"col_trk_ord_units","width":"70px"},{"accessor":"placedBy","format":"text","header":"Placed By","id":"col_trk_ord_placed"},{"accessor":"submittedAt","format":"datetime","header":"Submitted","id":"col_trk_ord_date","width":"155px"},{"accessor":"erpReference","format":"text","header":"ERP Ref","id":"col_trk_ord_erp","width":"125px"}]}
        rows={filterScreenRows(orderRows, signals, {"respectFilterQuery":true})}
        sourceEntity="Order"
        userPermissions={userPermissions}
        showSummaryRow={false}
        multiSelect={false}
        autoSelectFirstRow={true}
        filterable={true}
        searchable={true}
        selectedRowId={signals['selectTrackedOrder']?.id || signals['selectOrder']?.id || signals['selectRecord']?.id}
        onSelectRow={(row) => {
          emitSignal('selectTrackedOrder', row);
          emitSignal('selectOrder', row);
          emitSignal('selectRecord', row);
        }}
      />
    </div>
  </PanelErrorBoundary>}
      detailPane={<ResponsiveLayoutSplit direction="column" desktopStyle={{ flex: 1 }}>
      <PanelErrorBoundary title="Order Lines" basePanel="GridPanel" resetKey={signals['selectRecord']}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <GridPanel
        title="Order Lines"
        columns={[{"accessor":"sku","format":"text","header":"SKU","id":"col_trk_line_sku","width":"135px"},{"accessor":"productName","format":"text","header":"Product","id":"col_trk_line_name"},{"accessor":"category","format":"text","header":"Category","id":"col_trk_line_cat","width":"135px"},{"accessor":"quantity","format":"number","header":"Qty","id":"col_trk_line_qty","width":"80px"}]}
        rows={filterScreenRows(orderLineRows, signals, {"listenSignals":[{"signal":"selectTrackedOrder","mapping":{"orderId":"id"}}],"respectFilterQuery":true})}
        sourceEntity="OrderLine"
        userPermissions={userPermissions}
        showSummaryRow={false}
        multiSelect={true}
        defaultSelectAll={true}
        filterable={false}
        searchable={false}
        allowBulkDelete={false}
        allowBulkDuplicate={false}
        headerActionButtons={[{"action":"actionPoint","actionPointName":"REORDER_SELECTED_TO_BASKET","id":"btn_trk_reorder_selected","label":"🔁 Reorder Selected into Basket","variant":"primary","requiredPermissions":["BasketLine.create","BasketLine.update"]}] as any}
        emitSignal={emitSignal}
        onToast={(msg: string, type?: any) => (type === 'error' ? toast.error(msg) : type === 'warning' ? toast.warning(msg) : type === 'info' ? toast.info(msg) : toast.success(msg))}
        onExecuteActionPoint={async (apName: string, payload?: any) => { if (apName === 'REORDER_SELECTED_TO_BASKET') return await handlePaneOrderLinesGridReorderSelectedToBasket(payload); }}
        selectedRowId={signals['selectOrderLine']?.id}
        onSelectRow={(row) => {
          emitSignal('selectOrderLine', row);
        }}
      />
    </div>
  </PanelErrorBoundary>
      <PanelErrorBoundary title="Split Consignments & Tracking Links" basePanel="GridPanel" resetKey={signals['selectRecord']}>
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      <GridPanel
        title="Split Consignments & Tracking Links"
        columns={[{"accessor":"consignmentNumber","format":"text","header":"Consignment #","id":"col_trk_ship_num","width":"150px"},{"accessor":"carrier","format":"text","header":"Carrier","id":"col_trk_ship_carrier","width":"110px"},{"accessor":"fulfilmentSource","format":"text","header":"Fulfilment Source","id":"col_trk_ship_src","width":"140px"},{"accessor":"status","format":"badge","header":"Status","id":"col_trk_ship_status","width":"125px"},{"accessor":"trackingUrl","format":"text","header":"Tracking Link","id":"col_trk_ship_url"}]}
        rows={filterScreenRows(shipmentRows, signals, {"listenSignals":[{"signal":"selectTrackedOrder","mapping":{"orderId":"id"}}],"respectFilterQuery":true})}
        sourceEntity="Shipment"
        userPermissions={userPermissions}
        showSummaryRow={false}
        multiSelect={false}
        filterable={false}
        searchable={false}
        selectedRowId={signals['selectShipment']?.id}
        onSelectRow={(row) => {
          emitSignal('selectShipment', row);
        }}
      />
    </div>
  </PanelErrorBoundary>
    </ResponsiveLayoutSplit>}
    />
      </div>

      
    </div>
  );
}

export default function OrderTracking(props: OrderTrackingProps) {
  return (
    <PerliteSignalProvider screenName="OrderTracking">
      <OrderTrackingView {...props} />
    </PerliteSignalProvider>
  );
}
