import { useEffect, useState } from "react";
import {
    Title,
    Button,
     Group,
  Select, Paper, Stack, Text, ThemeIcon, Divider
} from "@mantine/core";
import { IconAdjustments, IconDatabase, IconDatabaseExport , IconCube, IconFilter, IconColumns, IconList, IconGripVertical,
    IconChevronDown, IconPlayerPlay } from "@tabler/icons-react";
import {
  DragDropProvider,
  useDraggable,
  useDroppable
} from "@dnd-kit/react";

import DimensionElementsDialog
  from "./DimensionElementsDialog";

import {
  DataGrid,
  type Column
} from "react-data-grid";

import "react-data-grid/lib/styles.css";

    type Props = {
        connections: PaloocaConnection[];
          selectedConnection: PaloocaConnection | null;
          selectedDatabase: string | null;
          selectedCube: string | null;
            onRunReport: (
              result: ReportResponse
            ) => void;
    };

    type AxisName =
      | "filters"
      | "columns"
      | "rows";

    type ContextRow = {
      name: string;
      value: string;
    };

    type FilterRow = {
      dimensionName: string;
      selectedElements: string;
    };

    type CellResult = {
      pathnames: string[];
      value: number | string | null;
      valueType: string;
    };

    type ReportResult = {
      [key: string]: CellResult;
    };

    type ReportCell = {
      value: number | string | null;
      valueType: string | null;
      path: string[];
    };

    type ReportTableRow = {
        members: string[];
      values: ReportCell[];
    };

    type ReportTable = {
      columnDimensions: string[];
      rowDimensions: string[];
      columns: string[];
      rows: ReportTableRow[];
    };

    type DimensionSelection = {
      dimensionName: string;
      selectedElementUniqueNames: string[];
    };

    type ReportRequest = {
      servDB: string;
      cubeName: string;
      filterDimensions: DimensionSelection[];
      rowDimensions: DimensionSelection[];
      columnDimensions: DimensionSelection[];
      expandedMembers: string[];
    };

    type ReportResponse = {
      request: ReportRequest;
      table: ReportTable;
    };

    type ReportAxis = "ROW" | "COLUMN";

    function DraggableDimension({
      dimension,
      onClick
    }: {
      dimension: string;
      onClick: () => void;
    }) {

      const { ref, isDragging } =
        useDraggable({
          id: dimension,
          data: {
            dimension
          }
        });

      return (
        <div
          ref={ref}
          onClick={onClick}
          style={{
            padding: "5px 7px",
            marginBottom: "4px",
            border: "1px solid var(--mantine-color-default-border)",
            borderRadius: "6px",
            background: "var(--mantine-color-body)",
            cursor: "grab",
            opacity: isDragging
              ? 0.4
              : 1
          }}
        >
          <Group gap={5} wrap="nowrap">
            <IconGripVertical size={15} style={{ flexShrink: 0, color: "var(--mantine-color-dimmed)" }} />
            <Text size="sm" fw={500} style={{ flex: 1, overflowWrap: "anywhere" }}>{dimension}</Text>
            <IconChevronDown size={14} style={{ flexShrink: 0, color: "var(--mantine-color-blue-6)" }} />
          </Group>
        </div>
      );
    }

    function DimensionDropZone({
      id,
      title,
      dimensions,
        onDimensionClick
    }: {
      id: AxisName;
      title: string;
      dimensions: string[];
        onDimensionClick: (
          dimension: string
        ) => void;
    }) {

      const {
        ref,
        isDropTarget
      } = useDroppable({
        id
      });

      return (
        <div
          ref={ref}
          style={{
            minWidth: 0,
            minHeight: "250px",
            padding: "8px",
            border: isDropTarget
              ? "1px solid #228be6"
              : "1px solid var(--mantine-color-default-border)",
            borderRadius: "8px",
            background: isDropTarget
              ? "var(--mantine-color-blue-light)"
              : "var(--mantine-color-body)"
          }}
        >
          <Group gap={6} wrap="nowrap" mb="xs" p={6} style={{ background: "var(--mantine-color-blue-light)", borderRadius: 6 }}>
            <ThemeIcon size={24} variant="light" radius="sm">
              {id === "filters" ? <IconFilter size={16} /> : id === "columns" ? <IconColumns size={16} /> : <IconList size={16} />}
            </ThemeIcon>
            <Text size="sm" fw={600} c="blue.7" style={{ flex: 1 }}>{title}</Text>
            <Text size="xs" c="dimmed">{dimensions.length}</Text>
          </Group>
            {dimensions.map(dimension => (
              <DraggableDimension
                key={dimension}
                dimension={dimension}
                onClick={() =>
                  onDimensionClick(dimension)
                }
              />
            ))}

        </div>
      );
    }
    export default function ReportDesigner({
            connections,
          selectedConnection,
          selectedDatabase,
          selectedCube,
          onRunReport
    }: Props) {
    const [connection, setConnection] =
      useState<PaloocaConnection | null>(
        selectedConnection
      );

    const [databases, setDatabases] =
      useState<string[]>([]);

    const [databaseName, setDatabaseName] =
      useState<string | null>(selectedDatabase);

    const [cubes, setCubes] =
            useState<string[]>([]);

    const [cubeName, setCubeName] =
      useState<string | null>(selectedCube);

    const [filters, setFilters] =
    useState<string[]>([]);

  const [columns, setColumns] =
    useState<string[]>([]);

  const [rows, setRows] =
    useState<string[]>([]);

    const [selectedDimension, setSelectedDimension] =
      useState<string | null>(null);

    const [editingDimension, setEditingDimension] =
      useState<string | null>(null);

    const [reportResult, setReportResult] =
      useState<ReportResult | null>(null);

    const [reportResponse, setReportResponse] =
      useState<ReportResponse | null>(null);

      const [reportTable, setReportTable] =
        useState<ReportTable | null>(null);

    const [reportError, setReportError] =
      useState<string | null>(null);

    const [reportLoading, setReportLoading] =
      useState(false);

      const [dimensions, setDimensions] =
        useState<string[]>([]);

    const [dimensionSelections, setDimensionSelections] =
      useState<Record<string, string[]>>({});

          const contextRows: ContextRow[] = [
            {
              name: "Database",
              value: databaseName ?? "Not selected"
            },
            {
              name: "Cube",
              value: cubeName ?? "Not selected"
            }
          ];

          const contextColumns: Column<ContextRow>[] = [
            {
              key: "name",
              name: "",
              width: 140,
              renderCell: ({ row }) => (
                <strong>{row.name}</strong>
              )
            },
            {
              key: "value",
              name: "",
              width: 360
            }
          ];

      const filterRows: FilterRow[] =
        reportResponse
          ? reportResponse.request.filterDimensions.map(
              filter => ({
                dimensionName:
                  filter.dimensionName,

                selectedElements:
                  filter.selectedElementUniqueNames
                    .map(toCaption)
                    .join(", ")
              })
            )
          : [];

    async function loadDatabases(connectionId: number) {
      const response = await fetch(
        `http://localhost:7050/palooca/${connectionId}/databases`
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: string[] = await response.json();

      setDatabases(data);
    }

    async function loadCubes(
      connectionId: number,
      databaseName: string
    ) {
      const response = await fetch(
        `http://localhost:7050/palooca/${connectionId}/database/${encodeURIComponent(databaseName)}/cubes`
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: string[] =
        await response.json();

      setCubes(data);
    }

    // 1. Получили исходные значения из App
    useEffect(() => {
      setConnection(selectedConnection);
      setDatabaseName(selectedDatabase);
      setCubeName(selectedCube);
    }, [
      selectedConnection,
      selectedDatabase,
      selectedCube
    ]);


    // 2. Поменялось connection -> загружаем databases
    useEffect(() => {
      console.log(
        "useEffect CONNECTION",
        connection
      );

      if (!connection) {
        setDatabases([]);
        setDatabaseName(null);
        setCubes([]);
        setCubeName(null);
        setDimensions([]);
        return;
      }

      loadDatabases(connection.id);

    }, [connection]);


    // 3. Поменялись dimensions -> раскладываем их по осям
    useEffect(() => {
      if (dimensions.length === 0) {
        setFilters([]);
        setColumns([]);
        setRows([]);
        return;
      }

      setRows(
        dimensions.filter(
          d => d.toLowerCase() === "measures"
        )
      );

      setColumns(
        dimensions.filter(
          d => d.toLowerCase() === "store"
        )
      );

      setFilters(
        dimensions.filter(
          d =>
            d.toLowerCase() !== "measures" &&
            d.toLowerCase() !== "store"
        )
      );

    }, [dimensions]);

    async function loadDimensions(
      connectionId: number,
      databaseName: string,
      cubeName: string
    ) {
      const response = await fetch(
        `http://localhost:7050/palooca/` +
        `${connectionId}/database/${encodeURIComponent(databaseName)}` +
        `/cube/${encodeURIComponent(cubeName)}/dimensions`
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: string[] = await response.json();

      setDimensions(data);
    }

    async function handleSelectCube(cube: string) {
      if (!selectedConnection || !selectedDatabase) {
        return;
      }

      setSelectedCube(cube);
      setDimensions([]);

      try {
        await loadDimensions(
          selectedConnection.id,
          selectedDatabase,
          cube
        );
      } catch (e) {
        console.error(e);
      }
    }

  useEffect(() => {
    if (dimensions.length === 0) {
      setFilters([]);
      setColumns([]);
      setRows([]);
      return;
    }
    setRows(
      dimensions.filter(
        (d) => d.toLowerCase() === "measures"
      )
    );

    setColumns(
      dimensions.filter(
        (d) => d.toLowerCase() === "store"
      )
    );

    setFilters(
      dimensions.filter(
        (d) =>
          d.toLowerCase() !== "measures" &&
          d.toLowerCase() !== "store"
      )
    );
  }, [dimensions]);

    function moveDimension(
      dimension: string,
      target:
        | "filters"
        | "columns"
        | "rows"
    ) {
      // сначала удаляем dimension из всех трёх списков
      setFilters((old) =>
        old.filter((d) => d !== dimension)
      );

      setColumns((old) =>
        old.filter((d) => d !== dimension)
      );

      setRows((old) =>
        old.filter((d) => d !== dimension)
      );

      // затем добавляем только в нужный список
      if (target === "filters") {
        setFilters((old) => [...old, dimension]);
      }

      if (target === "columns") {
        setColumns((old) => [...old, dimension]);
      }

      if (target === "rows") {
        setRows((old) => [...old, dimension]);
      }

      setSelectedDimension(null);
    }

    function toCaption(
      uniqueName: string
    ): string {

      const matches =
        [...uniqueName.matchAll(/\[([^\]]+)\]/g)];

      if (matches.length === 0) {
        return uniqueName;
      }

      return matches[
        matches.length - 1
      ][1];
    }

        const filterColumns: Column<FilterRow>[] = [
          {
            key: "dimensionName",
            name: "Filter",
            width: 180
          },
          {
            key: "selectedElements",
            name: "Selected elements",
            width: 360,

            renderCell: ({ row }) => (
              <div
                style={{
                  width: "100%",
                  cursor: "pointer",
                  display: "flex",
                  justifyContent: "space-between"
                }}
              >
                <span>
                  {row.selectedElements}
                </span>

                <span
                  style={{
                    opacity: 0.6
                  }}
                >
                  ▾
                </span>
              </div>
            )
          }
        ];

  return (
    <Stack gap="sm">
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon size={42} radius="md" variant="light" color="blue">
          <IconAdjustments size={28} stroke={1.8} />
        </ThemeIcon>
        <div>
          <Title order={3} c="blue.7">Report Designer</Title>
          <Text size="xs" c="dimmed">Configure your multidimensional report</Text>
        </div>
      </Group>
      <Paper withBorder radius="md" p="sm" shadow="xs">
<Group
  grow
  align="flex-start"
  gap="sm"
>
  <Select
    leftSection={<IconDatabase size={17} />}
    label="Database"
    placeholder="Select database"
    data={databases}
    value={databaseName}
    searchable
    clearable
      styles={{
        dropdown: {
          backgroundColor: "white",
          border: "1px solid #d0d0d0",
          boxShadow: "0 8px 24px rgba(0, 0, 0, 0.16)"
        },

        option: {
          backgroundColor: "white"
        }
      }}

      comboboxProps={{
        zIndex: 3000
      }}
    onChange={(value) => {
      setDatabaseName(value);

      setCubeName(null);
      setCubes([]);
      setDimensions([]);

      if (value && connection) {
        loadCubes(
          connection.id,
          value
        );
      }
    }}
  />

<Select
  leftSection={<IconCube size={17} />}
  label="Cube"
  placeholder="Select cube"
  data={cubes}
  value={cubeName}
  searchable
  clearable
  disabled={!databaseName}

  styles={{
    dropdown: {
      backgroundColor: "white",
      border: "1px solid #d0d0d0",
      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.16)"
    },

    option: {
      backgroundColor: "white"
    }
  }}

  comboboxProps={{
    zIndex: 3000
  }}

  onChange={(value) => {
    setCubeName(value);
    setDimensions([]);

    if (
      value &&
      connection &&
      databaseName
    ) {
      loadDimensions(
        connection.id,
        databaseName,
        value
      );
    }
  }}
/>
</Group>
        {reportResponse && (
          <div
            style={{
              marginTop: "8px"
            }}
          >
            <DataGrid
              columns={filterColumns}
              rows={filterRows}
              rowHeight={32}
              headerRowHeight={32}

              onCellClick={(args, event) => {

                if (
                  args.column.key !==
                  "selectedElements"
                ) {
                  return;
                }

                event.preventGridDefault();

                setEditingDimension(
                  args.row.dimensionName
                );
              }}
            />
          </div>
        )}
        </Paper>
      <div>
      <DragDropProvider
        onDragEnd={(event) => {

          if (event.canceled) {
            return;
          }

          const dimension =
            event.operation.source.id
              .toString();

          const target =
            event.operation.target?.id
              ?.toString() as
              | AxisName
              | undefined;

          if (!target) {
            return;
          }

          moveDimension(
            dimension,
            target
          );
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: "8px",
            alignItems: "stretch"
          }}
        >
          <DimensionDropZone
            id="filters"
            title="Filters"
            dimensions={filters}
              onDimensionClick={(dimension) =>
                setEditingDimension(dimension)
              }
          />

          <DimensionDropZone
            id="columns"
            title="Columns"
            dimensions={columns}
                     onDimensionClick={(dimension) =>
                       setEditingDimension(dimension)
                     }
          />

          <DimensionDropZone
            id="rows"
            title="Rows"
            dimensions={rows}
                          onDimensionClick={(dimension) =>
                            setEditingDimension(dimension)
                          }
          />
        </div>
      </DragDropProvider>
      </div>
        {selectedDimension && (
          <div
            style={{
              marginTop: "15px",
              display: "flex",
              gap: "10px",
              alignItems: "center"
            }}
          >
            <strong>
              {selectedDimension}
            </strong>

              <button
                onClick={() =>
                  setEditingDimension(selectedDimension)
                }
              >
                Select elements
              </button>

            <button
              onClick={() =>
                moveDimension(
                  selectedDimension,
                  "filters"
                )
              }
            >
              Move to Filters
            </button>

            <button
              onClick={() =>
                moveDimension(
                  selectedDimension,
                  "columns"
                )
              }
            >
              Move to Columns
            </button>

            <button
              onClick={() =>
                moveDimension(
                  selectedDimension,
                  "rows"
                )
              }
            >
              Move to Rows
            </button>
          </div>
        )}

    {editingDimension && (
      <DimensionElementsDialog
        open={true}

        connectionId={selectedConnection.id}
        databaseName={databaseName}
        cubeName={cubeName}

        dimensionName={
          editingDimension
        }

        selectedElements={
          dimensionSelections[
            editingDimension
          ] ?? []
        }

        onClose={() =>
          setEditingDimension(null)
        }

        onApply={(
          dimension,
          elements
        ) => {

          setDimensionSelections(
            (old) => ({
              ...old,
              [dimension]: elements
            })
          );

          setEditingDimension(null);
        }}
      />
    )}

        <div
          style={{
            marginTop: "4px"
          }}
        >
              <Divider mb="sm" />
              <Group justify="flex-end">
                <Button
                  leftSection={<IconPlayerPlay size={17} />}
                  variant="filled"
                  onClick={() => {
                    const layout: ReportLayoutRequest = {
                      connectionId: connection!.id,
                      databaseName: databaseName!,
                      cubeName: cubeName!,
                      filters,
                      columns,
                      rows,
                      selections: dimensionSelections
                    };

                    onRunReport(layout);
                  }}
                  disabled={!connection || !databaseName || !cubeName}
                >
                  Run Report
                </Button>
        </Group>
        </div>

        {reportError && (
          <div
            style={{
              color: "red",
              marginTop: "15px"
            }}
          >
            {reportError}
          </div>
        )}

        {reportResponse && (
            <div>
        <div
          style={{
            marginTop: "30px",
            marginBottom: "15px"
          }}
        >
          <h2>Report Result</h2>

          <div>
            <strong>Database:</strong> {databaseName}
          </div>

          <div>
            <strong>Cube:</strong> {cubeName}
          </div>

          <div>
            <strong>Filters:</strong>
          </div>

            <div style={{ marginTop: "15px" }}>
              {reportResponse.request.filterDimensions.map((filter) => (
                <div key={filter.dimensionName}>
                  <strong>{filter.dimensionName}:</strong>{" "}
                  {filter.selectedElementUniqueNames.join(", ")}
                </div>
              ))}
            </div>
        </div>
          </div>
        )}
    {reportTable && (
      <div style={{ marginTop: "30px" }}>
        <h2>React Data Grid</h2>

        <ReportDataGrid
          reportTable={reportTable}
          connectionId={connectionId}
          databaseName={databaseName}
          cubeName={cubeName}
          onDrillDown={drillDown}
      />
      </div>
    )}
    </Stack>
  );
}

