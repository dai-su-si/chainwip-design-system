import { Button, Flex, Popover, theme, Tooltip } from "antd";
import { ListFilter } from "lucide-react";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useDesignValues } from "../theme/designValues";

type FilterToolbarSlot = {
  key: string;
  /** 欄の幅（px）。1行に収まる欄の数を決め、収まらない欄を「ほかの絞り込み」へ回すのに使う */
  width: number;
  children: ReactNode;
};

type FilterToolbarProps = {
  slots: FilterToolbarSlot[];
  /** 右の主の操作（「ほかの絞り込み」へ回さない） */
  actions: ReactNode;
};

const MORE_FILTERS_LABEL = "ほかの絞り込み";

function maxVisibleSlots(
  slotWidths: number[],
  availableForLeft: number,
  innerGap: number,
  triggerReserve: number,
): number {
  const n = slotWidths.length;
  if (n === 0) return 0;
  const sum = (count: number) => {
    let s = 0;
    for (let i = 0; i < count; i++) s += slotWidths[i] ?? 0;
    return s;
  };
  const inlineCost = (m: number) => {
    if (m <= 0) return 0;
    return sum(m) + (m - 1) * innerGap;
  };
  const totalLeft = (m: number) => {
    if (m <= 0) return n > 0 ? triggerReserve : 0;
    const base = inlineCost(m);
    if (m >= n) return base;
    return base + innerGap + triggerReserve;
  };
  for (let m = n; m >= 0; m--) {
    if (totalLeft(m) <= availableForLeft) return m;
  }
  return 0;
}

export function FilterToolbar({ slots, actions }: FilterToolbarProps) {
  const { token } = theme.useToken();
  const values = useDesignValues().list;
  const collapseTriggerReserve = values.moreFiltersReserve;
  const gap = token.marginSM;
  const containerRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(slots.length);
  const [popoverOpen, setPopoverOpen] = useState(false);

  const widths = useMemo(() => slots.map((s) => s.width), [slots]);

  const remeasure = useCallback(() => {
    const root = containerRef.current;
    const act = actionsRef.current;
    if (!root) return;
    const actionsW = act?.offsetWidth ?? 0;
    const hasActions = Boolean(act);
    const between = hasActions ? gap : 0;
    const available = Math.max(0, root.clientWidth - actionsW - between);
    const next = maxVisibleSlots(widths, available, gap, collapseTriggerReserve);
    setVisibleCount((prev) => (prev === next ? prev : next));
  }, [widths, gap, collapseTriggerReserve]);

  useLayoutEffect(() => {
    remeasure();
    const root = containerRef.current;
    const act = actionsRef.current;
    if (!root) return;
    const ro = new ResizeObserver(() => remeasure());
    ro.observe(root);
    if (act) ro.observe(act);
    return () => ro.disconnect();
  }, [remeasure, slots.length, widths]);

  useLayoutEffect(() => {
    setPopoverOpen(false);
  }, [visibleCount]);

  const overflowSlots = slots.slice(visibleCount);
  const inlineSlots = slots.slice(0, visibleCount);

  const popoverContent =
    overflowSlots.length > 0 ? (
      <Flex vertical gap={token.marginMD} style={{ width: "100%" }}>
        {overflowSlots.map((slot) => (
          <div key={slot.key}>{slot.children}</div>
        ))}
      </Flex>
    ) : null;

  return (
    <Flex
      ref={containerRef}
      wrap={false}
      gap={gap}
      align="center"
      justify="space-between"
      style={{ flexShrink: 0, minWidth: 0 }}
    >
      <Flex
        data-list-filters=""
        wrap={false}
        gap={gap}
        align="center"
        style={{ flex: "1 1 auto", minWidth: 0, overflow: "hidden" }}
      >
        {inlineSlots.map((slot) => (
          <div
            key={slot.key}
            style={{ flex: "0 0 auto", maxWidth: "100%" }}
          >
            {slot.children}
          </div>
        ))}
        {overflowSlots.length > 0 ? (
          <Popover
            title={MORE_FILTERS_LABEL}
            content={popoverContent}
            trigger="click"
            placement="bottomLeft"
            open={popoverOpen}
            onOpenChange={setPopoverOpen}
            styles={{
              container: {
                maxWidth: `min(100vw - ${values.filterPopoverViewportGutter}px, ${values.filterPopoverMaxWidth}px)`,
              },
            }}
          >
            <Tooltip title={MORE_FILTERS_LABEL}>
              <Button
                type="default"
                icon={<ListFilter size={token.fontSize} />}
                aria-label={MORE_FILTERS_LABEL}
                style={{ flex: "0 0 auto" }}
              />
            </Tooltip>
          </Popover>
        ) : null}
      </Flex>
      <Flex ref={actionsRef} data-page-actions="" wrap={false} gap={gap} align="center" style={{ flexShrink: 0 }}>
        {actions}
      </Flex>
    </Flex>
  );
}
