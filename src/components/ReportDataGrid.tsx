import {
  DataGrid,
  type Column
} from "react-data-grid";

import "react-data-grid/lib/styles.css";
import "./ReportDataGrid.css";

import { useEffect, useState } from "react";
import {
   Stack,
  Badge,
  Button,
  Group,
  Paper
} from "@mantine/core";

    type ReportCell = {
      value: number | string | null;
      valueType: string | null;
      path: string[];
    };

    type ReportTableRow = {
        members: ReportMember[];
      values: ReportCell[];
    };

    type ReportMember = {
      uniqueName: string;
      caption: string;
      hasChildren: boolean;
      expanded: boolean;
      level: integer;
    };

    type ReportColumn = {
      key: string;
      members: ReportMember[];
    };

    type ReportTable = {
        columnDimensions: string[];
        rowDimensions: string[];
       columns: ReportColumn[];
      rows: ReportTableRow[];
    };

type GridRow = {
  [key: string]:
    | string
    | ReportCell
    | ReportMember;
};

    type DirtyCell = {
      path: string[];
      oldValue: number | string | null;
      newValue: number | string | null;
    };

    type Props = {
      reportTable: ReportTable;
      connectionId: number;
      databaseName: string;
      cubeName: string;

        onDrillDown: (
          axis: ReportAxis,
          dimensionName: string,
          member: ReportMember
        ) => void;

      onRecalculate: () => void;
    };

    function buildGridRows(
      reportTable: ReportTable
    ): GridRow[] {

      return reportTable.rows.map(row => {

        const gridRow: GridRow = {};

        row.members.forEach(
          (member, index) => {
            gridRow[`r${index}`] = member;
          }
        );

        row.values.forEach(
          (cell, index) => {
            gridRow[`c${index}`] = cell;
          }
        );

        return gridRow;
      });
    }

export default function ReportDataGrid({
  reportTable,
  connectionId,
  databaseName,
  cubeName,
  onDrillDown,
  onRecalculate
}: Props) {

      console.log(
        "===== REPORT DATA GRID NEW VERSION ====="
      );

    const [dirtyCells, setDirtyCells] =
      useState<Map<string, DirtyCell>>(new Map());

    const [savedCells, setSavedCells] = useState(0);

    async function saveChanges() {
      const changes =
        Array.from(dirtyCells.values());

      const response = await fetch(
        `http://localhost:7050/palooca/${connectionId}/writeback`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            databaseName,
            cubeName,
            changes
          })
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();

      if (result.affectedRows > 0) {
       setSavedCells(result.affectedRows);
       setDirtyCells(new Map());
      }
    }

    function parseValue(
      raw: string,
      valueType: string | null
    ): number | string | null {

      if (raw === "") {
        return null;
      }

      if (
        valueType === "Double" ||
        valueType === "Float"
      ) {
        return Number(raw);
      }

      if (
        valueType === "Integer" ||
        valueType === "Long"
      ) {
        return Number.parseInt(raw, 10);
      }

      return raw;
    }
console.log(
  "ROWS MEMBERS",
  reportTable.rows.map(row => row.members)
);
  const columns: Column<GridRow>[] = [

...reportTable.rowDimensions.map(
  (dimension, index): Column<GridRow> => ({
    key: `r${index}`,
    name: dimension,
    frozen: true,
    width: 150,

renderCell: ({ row, rowIdx }) => {
const member =
  row[`r${index}`] as ReportMember | undefined;

if (!member) {
  console.log(
    "MISSING ROW MEMBER",
    index,
    dimension,
    row
  );

  return null;
}

  const previousMember =
    rowIdx > 0
      ? gridRows[rowIdx - 1][`r${index}`] as ReportMember
      : null;

  const repeated =
    previousMember?.uniqueName ===
    member.uniqueName;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "4px",
        paddingLeft: `${member.level * 14}px`,
        color: repeated
          ? "#b0b0b0"
          : undefined
      }}
    >
                    <span>
                      {member.caption}
                    </span>
      {member.hasChildren && (
        <span
          style={{
            cursor: "pointer",
            fontWeight: "bold"
          }}
            onClick={(e) => {
              e.stopPropagation();

              onDrillDown(
                "ROW",
                dimension,
                member
              );
            }}
        >
        {member.expanded ? "▽" : "▷"}
        </span>
      )}
    </div>
  );
}
  })
),

...reportTable.columns.map(
  (reportColumn, index): Column<GridRow> => ({
    key: `c${index}`,
    name: "",

    width: 140,

    renderHeaderCell: () => (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%"
        }}
      >
        {reportColumn.members.map(
          (member, memberIndex) => {

            const dimension =
              reportTable.columnDimensions[
                memberIndex
              ];

console.log(
  "COLUMN HEADER",
  member.caption,
  member.hasChildren,
  member.expanded,
  dimension
);
            return (
              <div
                key={member.uniqueName}
                style={{
                  height: "26px",
                  lineHeight: "26px",
                  textAlign: "center",
                  borderBottom:
                    memberIndex <
                    reportColumn.members.length - 1
                      ? "1px solid #ddd"
                      : undefined,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis"
                }}
              >
                <span>
                  {member.caption}
                </span>

                {member.hasChildren && (
                  <span
                    style={{
                      cursor: "pointer",
                      marginLeft: "4px"
                    }}
                    onClick={(e) => {
                      e.stopPropagation();

                      onDrillDown(
                        "COLUMN",
                        dimension,
                        member
                      );
                    }}
                  >
                    {member.expanded ? "◁" : "▷"}
                  </span>
                )}
              </div>
            );
          }
        )}
      </div>
    ),

    editable: true,

    renderCell: ({ row }) => {
      const cell =
        row[`c${index}`] as ReportCell;

      if (!cell) {
        return null;
      }

      return (
        <div
          title={cell.path.join(" | ")}
          style={{
            textAlign: "right",
            width: "100%"
          }}
        >
          {cell.value ?? ""}
        </div>
      );
    },

    // renderEditCell оставляем твой
        renderEditCell: ({
          row,
          onRowChange
        }) => {

          const key = `c${index}`;

          const cell =
            row[key] as ReportCell;

          return (
            <input
              autoFocus
              value={cell?.value ?? ""}
              onChange={(e) => {

            const newCell: ReportCell = {
              ...cell,
              value: parseValue(
                e.target.value,
                cell.valueType
              )
            };

                onRowChange({
                  ...row,
                  [key]: newCell
                });
              }}
              style={{
                width: "100%",
                height: "100%",
                boxSizing: "border-box"
              }}
            />
          );
        }
  })
)
  ];

    const [gridRows, setGridRows] =
      useState<GridRow[]>(
        () => buildGridRows(reportTable)
      );

      useEffect(() => {
        setGridRows(
          buildGridRows(reportTable)
        );
      }, [reportTable]);

  return (
      <div>
<DataGrid
  className="palooca-grid"
  columns={columns}
  rows={gridRows}
  style={{ height: 410 }}
    headerRowHeight={
      26 * Math.max(
        1,
        reportTable.columns[0]?.members.length ?? 1
      )
    }
    onRowsChange={(newRows, data) => {
      const rowIndex = data.indexes[0];
      const columnKey = data.column.key;

      const oldCell =
        gridRows[rowIndex][columnKey] as ReportCell;

      const newCell =
        newRows[rowIndex][columnKey] as ReportCell;

      if (oldCell && newCell) {
        setDirtyCells((old) => {
          const copy = new Map(old);

          copy.set(
            oldCell.path.join("|"),
            {
              path: oldCell.path,
              oldValue: oldCell.value,
              newValue: newCell.value
            }
          );

          return copy;
        });
      }

      setGridRows(newRows);
    }}
/>
                          <Stack gap="xs" mt={5}/>
<div>
<Paper
    withBorder
    mt="sx"
    radius="md"
    px="md"
    py="xs"
    shadow="xs"
>
  <Group justify="space-between">
    <Group gap="sm">
      <Badge
        variant="light"
        color={dirtyCells.size > 0 ? "orange" : "gray"}
      >
        Changed cells: {dirtyCells.size}
      </Badge>

      <Badge
        variant="light"
        color={savedCells > 0 ? "blue" : "gray"}
      >
        Saved cells: {savedCells}
      </Badge>
    </Group>

    <Group gap="sm">
      <Button
        variant="default"
        onClick={onRecalculate}
      >
        Recalculate
      </Button>

      <Button
        onClick={saveChanges}
        disabled={dirtyCells.size === 0}
      >
        Save changes
      </Button>
    </Group>
  </Group>
</Paper>
</div>
</div>
  );
}