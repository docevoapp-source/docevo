import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ScrollView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';

import { colors, typography, spacing, radii, sizes } from '../../../theme/tokens';
import type { TableColumn, TableColumnRole, TableConfig, TemplateField } from '../../../types';

// ── Defaults ─────────────────────────────────

const DEFAULT_COLUMNS: TableColumn[] = [
  { id: 'description', label: 'Description', type: 'text', role: 'description' },
  { id: 'qty', label: 'Qty', type: 'number', role: 'quantity' },
  { id: 'rate', label: 'Rate', type: 'money', role: 'rate' },
  { id: 'amount', label: 'Amount', type: 'money', role: 'amount' },
];

const DEFAULT_TABLE_CONFIG: TableConfig = {
  columns: DEFAULT_COLUMNS,
  showGst: true,
  gstPercent: 18,
};

const ROLE_OPTIONS: { value: TableColumnRole; label: string; hint: string }[] = [
  { value: 'none', label: 'None', hint: 'Plain data column' },
  { value: 'description', label: 'Description', hint: 'Text label for the line item' },
  { value: 'quantity', label: 'Quantity', hint: 'Multiplied with Rate → Amount' },
  { value: 'rate', label: 'Rate', hint: 'Unit price, multiplied with Qty' },
  { value: 'amount', label: 'Amount', hint: 'Auto-computed: Qty × Rate' },
];

let _colCounter = 0;
const nextColId = (): string => `col_${Date.now()}_${++_colCounter}`;

// ── Helpers ──────────────────────────────────

const parseRowData = (value: string): Record<string, unknown> => {
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed === 'object' && parsed !== null) return parsed as Record<string, unknown>;
  } catch { /* fallthrough */ }
  return {};
};

const getTableConfig = (typeOptions: Record<string, unknown> | undefined): TableConfig => {
  if (!typeOptions?.tableConfig) return DEFAULT_TABLE_CONFIG;
  const cfg = typeOptions.tableConfig as TableConfig;
  if (!cfg.columns || cfg.columns.length === 0) return DEFAULT_TABLE_CONFIG;
  return { ...DEFAULT_TABLE_CONFIG, ...cfg };
};

const formatAmount = (n: number): string =>
  n.toLocaleString('en-IN', { maximumFractionDigits: 2 });

const computeRowAmount = (rowData: Record<string, unknown>, columns: TableColumn[]): number => {
  const amountCol = columns.find((c) => c.role === 'amount');
  if (amountCol) {
    const qtyCol = columns.find((c) => c.role === 'quantity');
    const rateCol = columns.find((c) => c.role === 'rate');
    if (qtyCol && rateCol) {
      const qty = Number(rowData[qtyCol.id]) || 0;
      const rate = Number(rowData[rateCol.id]) || 0;
      return qty * rate;
    }
  }
  return 0;
};

const getCellValue = (rowData: Record<string, unknown>, col: TableColumn, allCols: TableColumn[]): string => {
  if (col.role === 'amount') {
    return formatAmount(computeRowAmount(rowData, allCols));
  }
  const raw = rowData[col.id];
  if (raw === undefined || raw === null) return '';
  return String(raw);
};

const isNumericRole = (role: TableColumnRole): boolean =>
  role === 'quantity' || role === 'rate' || role === 'none';

// ── Props ────────────────────────────────────

interface TableEditorProps {
  sectionId: string;
  fields: TemplateField[];
  typeOptions?: Record<string, unknown>;
  onUpdateField: (sectionId: string, field: TemplateField) => void;
  onAddRow: (sectionId: string) => void;
  onDeleteRow: (sectionId: string, fieldId: string) => void;
  onUpdateTypeOptions?: (sectionId: string, options: Record<string, unknown>) => void;
}

// ── Component ────────────────────────────────

export const TableEditor = ({
  sectionId,
  fields,
  typeOptions,
  onUpdateField,
  onAddRow,
  onDeleteRow,
  onUpdateTypeOptions,
}: TableEditorProps): React.JSX.Element => {
  const config = useMemo(() => getTableConfig(typeOptions), [typeOptions]);
  const { columns } = config;

  const [columnModalVisible, setColumnModalVisible] = useState(false);
  const [editingColumn, setEditingColumn] = useState<TableColumn | null>(null);
  const [colLabelDraft, setColLabelDraft] = useState('');
  const [colRoleDraft, setColRoleDraft] = useState<TableColumnRole>('none');
  const [colTypeDraft, setColTypeDraft] = useState<'text' | 'number' | 'money'>('text');

  const rows = useMemo(
    () =>
      [...fields]
        .filter((f) => f.label === 'row')
        .sort((a, b) => a.order - b.order),
    [fields],
  );

  // ── Config update helper ───────────────────
  const updateConfig = useCallback(
    (patch: Partial<TableConfig>) => {
      const next: TableConfig = { ...config, ...patch };
      onUpdateTypeOptions?.(sectionId, {
        ...(typeOptions ?? {}),
        tableConfig: next,
      });
    },
    [config, sectionId, typeOptions, onUpdateTypeOptions],
  );

  // ── Cell editing ───────────────────────────
  const updateCell = useCallback(
    (field: TemplateField, colId: string, rawValue: string) => {
      const current = parseRowData(field.value);
      const col = columns.find((c) => c.id === colId);
      if (col && (col.type === 'number' || col.type === 'money')) {
        const num = Number(rawValue);
        current[colId] = Number.isFinite(num) ? num : 0;
      } else {
        current[colId] = rawValue;
      }
      onUpdateField(sectionId, { ...field, value: JSON.stringify(current) });
    },
    [sectionId, columns, onUpdateField],
  );

  const confirmDeleteRow = useCallback(
    (field: TemplateField, idx: number) => {
      Alert.alert('Delete Row', `Remove row ${idx + 1}?`, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteRow(sectionId, field.id) },
      ]);
    },
    [sectionId, onDeleteRow],
  );

  // ── Column management ─────────────────────
  const openAddColumn = useCallback(() => {
    setEditingColumn(null);
    setColLabelDraft('');
    setColRoleDraft('none');
    setColTypeDraft('text');
    setColumnModalVisible(true);
  }, []);

  const openEditColumn = useCallback((col: TableColumn) => {
    setEditingColumn(col);
    setColLabelDraft(col.label);
    setColRoleDraft(col.role);
    setColTypeDraft(col.type === 'money' ? 'money' : col.type === 'number' ? 'number' : 'text');
    setColumnModalVisible(true);
  }, []);

  const handleSaveColumn = useCallback(() => {
    const label = colLabelDraft.trim();
    if (!label) return;
    setColumnModalVisible(false);

    if (editingColumn) {
      const updated = columns.map((c) =>
        c.id === editingColumn.id
          ? { ...c, label, role: colRoleDraft, type: colTypeDraft }
          : c,
      );
      updateConfig({ columns: updated });
    } else {
      const newCol: TableColumn = {
        id: nextColId(),
        label,
        type: colTypeDraft,
        role: colRoleDraft,
      };
      updateConfig({ columns: [...columns, newCol] });
    }
  }, [editingColumn, colLabelDraft, colRoleDraft, colTypeDraft, columns, updateConfig]);

  const handleDeleteColumn = useCallback(
    (colId: string) => {
      const col = columns.find((c) => c.id === colId);
      if (!col) return;
      Alert.alert('Remove Column', `Delete "${col.label}" column?`, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => updateConfig({ columns: columns.filter((c) => c.id !== colId) }),
        },
      ]);
    },
    [columns, updateConfig],
  );

  const moveColumn = useCallback(
    (colId: string, dir: -1 | 1) => {
      const idx = columns.findIndex((c) => c.id === colId);
      if (idx < 0) return;
      const target = idx + dir;
      if (target < 0 || target >= columns.length) return;
      const next = [...columns];
      [next[idx], next[target]] = [next[target], next[idx]];
      updateConfig({ columns: next });
    },
    [columns, updateConfig],
  );

  // ── Totals ────────────────────────────────
  const hasAmountCol = columns.some((c) => c.role === 'amount');

  const totals = useMemo(() => {
    if (!hasAmountCol) return null;
    const subtotal = rows.reduce((sum, f) => {
      const data = parseRowData(f.value);
      return sum + computeRowAmount(data, columns);
    }, 0);
    const gst = config.showGst ? Math.round(subtotal * (config.gstPercent / 100)) : 0;
    return { subtotal, gst, grand: subtotal + gst };
  }, [rows, columns, config.showGst, config.gstPercent, hasAmountCol]);

  // ── Visible columns (amount column is read-only computed) ──
  const visibleCols = columns;

  const COL_W_INDEX = 28;
  const COL_W_DESC = 140;
  const COL_W_NUM = 80;
  const COL_W_ACTION = 32;
  const colWidth = (col: TableColumn): number =>
    col.role === 'description' ? COL_W_DESC : COL_W_NUM;
  const tableContentWidth =
    COL_W_INDEX + visibleCols.reduce((s, c) => s + colWidth(c), 0) + COL_W_ACTION;

  return (
    <View style={styles.container}>
      {/* ── Column config bar ── */}
      <View style={styles.configBar}>
        <TouchableOpacity style={styles.configChip} onPress={openAddColumn} activeOpacity={0.7}>
          <Ionicons name="add" size={14} color={colors.PRIMARY} />
          <Text style={styles.configChipText}>Column</Text>
        </TouchableOpacity>

        <View style={styles.configRight}>
          <View style={styles.gstToggle}>
            <Text style={styles.gstLabel}>GST</Text>
            <Switch
              value={config.showGst}
              onValueChange={(v) => updateConfig({ showGst: v })}
              trackColor={{ false: colors.BORDER, true: `${colors.PRIMARY}55` }}
              thumbColor={config.showGst ? colors.PRIMARY : colors.INK_3}
              style={styles.gstSwitch}
            />
          </View>
          {config.showGst && (
            <View style={styles.gstPercentWrap}>
              <TextInput
                style={styles.gstPercentInput}
                value={String(config.gstPercent)}
                onChangeText={(v) => {
                  const n = Number(v);
                  if (Number.isFinite(n) && n >= 0) updateConfig({ gstPercent: n });
                }}
                keyboardType="numeric"
                selectTextOnFocus
              />
              <Text style={styles.gstPercentSymbol}>%</Text>
            </View>
          )}
        </View>
      </View>

      {/* ── Column pills — tap to edit, long-press to delete ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.colPillStrip}
        style={styles.colPillScroll}
      >
        {columns.map((col, i) => (
          <TouchableOpacity
            key={col.id}
            style={[styles.colPill, col.role === 'amount' && styles.colPillComputed]}
            onPress={() => openEditColumn(col)}
            onLongPress={() => handleDeleteColumn(col.id)}
            activeOpacity={0.7}
          >
            <Text style={styles.colPillLabel} numberOfLines={1}>{col.label}</Text>
            {col.role !== 'none' && (
              <Text style={styles.colPillRole}>{col.role === 'amount' ? 'auto' : col.role}</Text>
            )}
            <View style={styles.colPillActions}>
              {i > 0 && (
                <TouchableOpacity onPress={() => moveColumn(col.id, -1)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="chevron-back" size={12} color={colors.INK_3} />
                </TouchableOpacity>
              )}
              {i < columns.length - 1 && (
                <TouchableOpacity onPress={() => moveColumn(col.id, 1)} hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                  <Ionicons name="chevron-forward" size={12} color={colors.INK_3} />
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ── Horizontally scrollable table area ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator
        style={styles.tableScrollOuter}
        nestedScrollEnabled
      >
        <View style={{ width: tableContentWidth }}>
          {/* Column headers */}
          <View style={styles.headerRow}>
            <Text style={[styles.colHeader, { width: COL_W_INDEX }]}>#</Text>
            {visibleCols.map((col) => (
              <Text
                key={col.id}
                style={[
                  styles.colHeader,
                  { width: colWidth(col), textAlign: col.role === 'description' ? 'left' : 'right' },
                ]}
                numberOfLines={1}
              >
                {col.label}
              </Text>
            ))}
            <View style={{ width: COL_W_ACTION, alignItems: 'center' }} />
          </View>

          {/* Data rows */}
          {rows.map((field, idx) => {
            const rowData = parseRowData(field.value);
            return (
              <View key={field.id} style={[styles.dataRow, idx % 2 === 1 && styles.dataRowZebra]}>
                <Text style={[styles.rowNum, { width: COL_W_INDEX }]}>{idx + 1}</Text>
                {visibleCols.map((col) => {
                  const w = colWidth(col);
                  if (col.role === 'amount') {
                    return (
                      <Text key={col.id} style={[styles.amountText, { width: w, textAlign: 'right' }]} numberOfLines={1}>
                        {getCellValue(rowData, col, columns)}
                      </Text>
                    );
                  }
                  const isNum = col.type === 'number' || col.type === 'money';
                  return (
                    <TextInput
                      key={col.id}
                      style={[
                        styles.cell,
                        { width: w },
                        isNum && styles.cellNumeric,
                      ]}
                      value={getCellValue(rowData, col, columns)}
                      onChangeText={(v) => updateCell(field, col.id, v)}
                      placeholder={col.label}
                      placeholderTextColor={colors.INK_3}
                      keyboardType={isNum ? 'numeric' : 'default'}
                      selectTextOnFocus={isNum}
                    />
                  );
                })}
                <TouchableOpacity
                  style={{ width: COL_W_ACTION, alignItems: 'center', justifyContent: 'center' }}
                  onPress={() => confirmDeleteRow(field, idx)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Ionicons name="close-circle-outline" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      </ScrollView>

      {/* ── Add row ── */}
      <TouchableOpacity style={styles.addRowButton} onPress={() => onAddRow(sectionId)} activeOpacity={0.7}>
        <Ionicons name="add" size={16} color={colors.PRIMARY} />
        <Text style={styles.addRowLabel}>Add Row</Text>
      </TouchableOpacity>

      {/* ── Totals ── */}
      {totals && rows.length > 0 && (
        <View style={styles.totalsBox}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalValue}>{formatAmount(totals.subtotal)}</Text>
          </View>
          {config.showGst && (
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>GST {config.gstPercent}%</Text>
              <Text style={styles.totalValue}>{formatAmount(totals.gst)}</Text>
            </View>
          )}
          <View style={[styles.totalRow, styles.grandRow]}>
            <Text style={styles.grandLabel}>Grand Total</Text>
            <Text style={styles.grandValue}>{formatAmount(totals.grand)}</Text>
          </View>
        </View>
      )}

      {/* ─────────────────────────────────────────
          COLUMN EDITOR MODAL
      ───────────────────────────────────────── */}
      <Modal
        visible={columnModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setColumnModalVisible(false)}
        statusBarTranslucent
      >
        <View style={styles.modalWrapper}>
          <TouchableOpacity
            style={[StyleSheet.absoluteFillObject, styles.modalDim]}
            onPress={() => setColumnModalVisible(false)}
            activeOpacity={1}
          />
          <View style={styles.modalCard} onStartShouldSetResponder={() => true}>
            <Text style={styles.modalTitle}>
              {editingColumn ? 'Edit Column' : 'Add Column'}
            </Text>

            {/* Label */}
            <Text style={styles.fieldLabel}>Column Name</Text>
            <TextInput
              style={styles.modalInput}
              value={colLabelDraft}
              onChangeText={setColLabelDraft}
              placeholder="e.g. Discount, HSN Code"
              placeholderTextColor={colors.INK_3}
              autoFocus
            />

            {/* Type */}
            <Text style={styles.fieldLabel}>Data Type</Text>
            <View style={styles.segmentControl}>
              {(['text', 'number', 'money'] as const).map((t) => {
                const active = colTypeDraft === t;
                return (
                  <TouchableOpacity
                    key={t}
                    style={[styles.segmentOption, active && styles.segmentActive]}
                    onPress={() => setColTypeDraft(t)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.segmentText, active && styles.segmentTextActive]}>
                      {t === 'money' ? 'Money' : t === 'number' ? 'Number' : 'Text'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Role */}
            <Text style={styles.fieldLabel}>Role</Text>
            <View style={styles.roleList}>
              {ROLE_OPTIONS.map((opt) => {
                const active = colRoleDraft === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.roleRow, active && styles.roleRowActive]}
                    onPress={() => setColRoleDraft(opt.value)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.roleRadio, active && styles.roleRadioActive]}>
                      {active && <View style={styles.roleRadioDot} />}
                    </View>
                    <View style={styles.roleTextWrap}>
                      <Text style={[styles.roleLabel, active && styles.roleLabelActive]}>{opt.label}</Text>
                      <Text style={styles.roleHint}>{opt.hint}</Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Actions */}
            <View style={styles.modalActions}>
              {editingColumn && (
                <TouchableOpacity
                  style={styles.modalDeleteBtn}
                  onPress={() => {
                    setColumnModalVisible(false);
                    handleDeleteColumn(editingColumn.id);
                  }}
                  activeOpacity={0.7}
                >
                  <Ionicons name="trash-outline" size={16} color="#EF4444" />
                </TouchableOpacity>
              )}
              <View style={styles.modalActionsSpacer} />
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setColumnModalVisible(false)}
                activeOpacity={0.7}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalSaveBtn, !colLabelDraft.trim() && styles.modalBtnDisabled]}
                onPress={handleSaveColumn}
                activeOpacity={0.85}
                disabled={!colLabelDraft.trim()}
              >
                <Text style={styles.modalSaveText}>{editingColumn ? 'Update' : 'Add'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.MD,
    borderTopWidth: 1,
    borderTopColor: colors.BORDER,
    paddingTop: spacing.MD,
  },

  // ── Config bar ──────────────────────────────
  configBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.MD,
  },
  configChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XS,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.PRIMARY,
    backgroundColor: `${colors.PRIMARY}0D`,
  },
  configChipText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.PRIMARY,
  },
  configRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.SM,
  },
  gstToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gstLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_2,
  },
  gstSwitch: {
    transform: [{ scaleX: 0.75 }, { scaleY: 0.75 }],
  },
  gstPercentWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    paddingHorizontal: 6,
    height: 28,
  },
  gstPercentInput: {
    width: 28,
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK,
    textAlign: 'center',
    padding: 0,
  },
  gstPercentSymbol: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },

  // ── Column pills ────────────────────────────
  colPillScroll: {
    marginBottom: spacing.MD,
  },
  colPillStrip: {
    gap: spacing.SM,
    paddingRight: spacing.SM,
  },
  colPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.SM,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.SURFACE,
  },
  colPillComputed: {
    borderColor: `${colors.PRIMARY}40`,
    backgroundColor: `${colors.PRIMARY}08`,
  },
  colPillLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK,
    maxWidth: 80,
  },
  colPillRole: {
    fontSize: 9,
    fontWeight: '700',
    color: colors.PRIMARY,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    opacity: 0.7,
  },
  colPillActions: {
    flexDirection: 'row',
    gap: 2,
  },

  // ── Table scroll wrapper ─────────────────────
  tableScrollOuter: {
    marginHorizontal: -4,
  },

  // ── Table headers ───────────────────────────
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: spacing.SM,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  colHeader: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // ── Data rows ───────────────────────────────
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.XS,
    minHeight: 40,
  },
  dataRowZebra: {
    backgroundColor: `${colors.PRIMARY}06`,
    borderRadius: 6,
  },
  rowNum: {
    fontSize: 10,
    color: colors.INK_3,
    textAlign: 'center',
  },
  cell: {
    fontSize: typography.CAPTION,
    color: colors.INK,
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  cellNumeric: {
    textAlign: 'right',
  },
  amountText: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_2,
  },

  // ── Add row ─────────────────────────────────
  addRowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.XS,
    height: 36,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: `${colors.PRIMARY}4D`,
    marginTop: spacing.MD,
  },
  addRowLabel: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.PRIMARY,
  },

  // ── Totals ──────────────────────────────────
  totalsBox: {
    marginTop: spacing.BASE,
    alignSelf: 'flex-end',
    width: '55%',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  totalLabel: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
  },
  totalValue: {
    fontSize: typography.MICRO,
    color: colors.INK_2,
    fontWeight: '500',
  },
  grandRow: {
    marginTop: spacing.XS,
    paddingTop: spacing.SM,
    borderTopWidth: 2,
    borderTopColor: colors.PRIMARY,
  },
  grandLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '700',
    color: colors.PRIMARY,
  },
  grandValue: {
    fontSize: typography.CAPTION,
    fontWeight: '700',
    color: colors.PRIMARY,
  },

  // ── Modal ───────────────────────────────────
  modalWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalDim: {
    backgroundColor: 'rgba(15, 18, 34, 0.50)',
  },
  modalCard: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.LG,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.INK,
    marginBottom: spacing.BASE,
  },
  fieldLabel: {
    fontSize: typography.MICRO,
    fontWeight: '700',
    color: colors.INK_3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.XS,
    marginTop: spacing.MD,
  },
  modalInput: {
    height: 50,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
    fontSize: typography.BODY,
    color: colors.INK,
  },

  // ── Segment control ─────────────────────────
  segmentControl: {
    flexDirection: 'row',
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    overflow: 'hidden',
  },
  segmentOption: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: colors.BG,
  },
  segmentActive: {
    backgroundColor: colors.PRIMARY,
  },
  segmentText: {
    fontSize: typography.MICRO,
    fontWeight: '600',
    color: colors.INK_2,
  },
  segmentTextActive: {
    color: colors.SURFACE,
  },

  // ── Role list ───────────────────────────────
  roleList: {
    gap: spacing.XS,
  },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.MD,
    paddingVertical: spacing.SM,
    paddingHorizontal: spacing.MD,
    borderRadius: radii.INPUT,
    borderWidth: 1,
    borderColor: colors.BORDER,
    backgroundColor: colors.BG,
  },
  roleRowActive: {
    borderColor: colors.PRIMARY,
    backgroundColor: `${colors.PRIMARY}0A`,
  },
  roleRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleRadioActive: {
    borderColor: colors.PRIMARY,
  },
  roleRadioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.PRIMARY,
  },
  roleTextWrap: {
    flex: 1,
  },
  roleLabel: {
    fontSize: typography.BODY,
    color: colors.INK_2,
  },
  roleLabelActive: {
    color: colors.PRIMARY,
    fontWeight: '600',
  },
  roleHint: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: 1,
  },

  // ── Modal actions ───────────────────────────
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.LG,
    gap: spacing.MD,
  },
  modalDeleteBtn: {
    width: 44,
    height: 44,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalActionsSpacer: {
    flex: 1,
  },
  modalCancelBtn: {
    height: 44,
    paddingHorizontal: spacing.BASE,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK_2,
  },
  modalSaveBtn: {
    height: 44,
    paddingHorizontal: spacing.LG,
    borderRadius: radii.PILL,
    backgroundColor: colors.PRIMARY,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalSaveText: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.SURFACE,
  },
  modalBtnDisabled: {
    opacity: 0.45,
  },
});
