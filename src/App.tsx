import { useEffect, useState } from "react";

import ConnectionForm from "./components/ConnectionForm";
import ConnectionList from "./components/ConnectionList";
import ReportDesigner from "./components/ReportDesigner";
import ConnectionManager  from "./components/ConnectionManager";
import ReportDataGrid  from "./components/ReportDataGrid";
import "./components/ReportDataGrid.css";

import {
      DataGrid,
  type Column
} from "react-data-grid";

import "react-data-grid/lib/styles.css";
import type { PaloocaConnection } from "./types";
import { IconChartBar } from "@tabler/icons-react";
import { IconChartHistogram } from '@tabler/icons-react';
import { IconLinkCheck } from '@tabler/icons-react';
import { IconLink } from '@tabler/icons-react';
import { IconAdjustments } from '@tabler/icons-react';
import { IconDatabase, IconCube } from "@tabler/icons-react";
import { IconFilter } from '@tabler/icons-react';
import { Divider } from "@mantine/core";
import { ThemeIcon } from "@mantine/core";

import {
  Button,
  Group,
  NumberInput,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
  Modal
} from "@mantine/core";

    type ContextRow = {
      name: string;
      value: string;
    };

    type FilterRow = {
      dimensionName: string;
      selectedElements: string;
    };

function App() {
    const [connectionsOpen, setConnectionsOpen] =
      useState(false);

  const [connections, setConnections] =
    useState<PaloocaConnection[]>([]);

  const [selectedConnection, setSelectedConnection] =
    useState<PaloocaConnection | null>(null);

  const [databases, setDatabases] =
      useState<string[]>([]);

    const [selectedDatabase, setSelectedDatabase] =
      useState<string | null>(null);

    const [cubes, setCubes] =
      useState<string[]>([]);

    const [selectedCube, setSelectedCube] =
      useState<string | null>(null);

    const [dimensions, setDimensions] =
      useState<string[]>([]);

    const [reportDesignerOpen, setReportDesignerOpen] =
      useState(false);

    const [reportResponse, setReportResponse] =
      useState<ReportResponse | null>(null);

      const [reportTable, setReportTable] =
        useState<ReportTable | null>(null);

    const [dimensionSelections, setDimensionSelections] =
      useState<Record<string, string[]>>({});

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

  const [lastReportRequest, setLastReportRequest] =
    useState<ReportLayoutRequest | null>(null);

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
  async function loadConnections() {
    const response = await fetch(
      "http://localhost:7050/palooca/connection/all"
    );

    const data: PaloocaConnection[] =
      await response.json();

    setConnections(data);
  }

  useEffect(() => {
    loadConnections();
  }, []);


    async function handleSelectConnection(
      connection: PaloocaConnection
    ) {
      setSelectedConnection(connection);

      setDatabases([]);

    }
    async function handleSelectDatabase(
      database: string
    ) {
      if (!selectedConnection) {
        return;
      }

      setSelectedDatabase(database);

      // если до этого был выбран другой database,
      // старые cubes сразу убираем
      setCubes([]);
    }
        const filterColumns: Column<FilterRow>[] = [
          {
            key: "dimensionName",
            name: "Filter",
            cellClass: "filter-dimension-cell",
                renderHeaderCell: ({ column }) => (
                  <Group gap={6} wrap="nowrap" h="100%" justify="center">
                    <IconFilter size={16} stroke={2} />
                    <Text size="xs" fw={600} truncate>
                      {column.name}
                    </Text>
                  </Group>
                ),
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

       async function handleRunReport(
         request: ReportLayoutRequest
       ) {
         setLastReportRequest(request);

         await runReport(request);

         setReportDesignerOpen(false);
       }

        async function runReport(request: ReportLayoutRequest) {
          const response = await fetch(
            "http://localhost:7050/palooca/report/run",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify(request)
            }
          );

          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const result: ReportResponse =
            await response.json();

          setReportResponse(result);

          return result;
        }

        async function drillDown(
            axis: "ROW" | "COLUMN",
            dimensionName: string,
          member: ReportMember
        ) {

          const response = await fetch(
            "http://localhost:7050/palooca/report/drill-down",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                connectionId: selectedConnection.id,
                request: reportResponse!.request,
                axis,
                dimensionName,
                memberUniqueName: member.uniqueName,
                action: "EXPAND"
              })
            }
          );

          if (!response.ok) {
            throw new Error(
              `HTTP ${response.status}`
            );
          }

          const result: ReportResponse =
            await response.json();

          setReportResponse(result);
          setReportTable(result.table);

          setDimensionSelections(
            result.request.selections
          );
        }

    async function handleRecalculate() {
      if (!lastReportRequest) {
        return;
      }

      await runReport(lastReportRequest);
    }

  return (
    <div>
<Paper
  withBorder
  radius="md"
  px="md"
  py="xs"
  shadow="xs"
>
  <Group justify="space-between" wrap="nowrap">

    <div>
<Group gap="sm" wrap="nowrap">

  <ThemeIcon
    size={42}
    radius="md"
    variant="light"
    color="blue"
  >
    <IconChartHistogram size={28} stroke={1.8} />
  </ThemeIcon>

  <div>
    <Title order={3} c="blue.7">
      Web-Palooca
    </Title>

    <Text size="xs" c="dimmed">
      Multidimensional Analytics
    </Text>
  </div>

</Group>
    </div>

    <Group gap="sm" wrap="nowrap">
      <Button
        variant="light"
        onClick={() => setConnectionsOpen(true)}
      >
        <ThemeIcon
          size={23}
          radius="md"
          variant="light"
          color="blue"
        >
          <IconLink size={21} stroke={1.5} />
        </ThemeIcon>
          Connections
      </Button>

      <Button
        variant="light"
        onClick={() => setReportDesignerOpen(true)}
      >

         <ThemeIcon
           size={23}
           radius="md"
           variant="light"
           color="blue"
         >
           <IconAdjustments size={21} stroke={1.5} />
         </ThemeIcon>
                Configure report
      </Button>
    </Group>

  </Group>
</Paper>

        <Modal
          opened={connectionsOpen}
          onClose={() =>
            setConnectionsOpen(false)
          }
        >
          <ConnectionList
            connections={connections}
            onSelect={(connection) => {
              // пока можно просто запомнить
              // или потом загрузить databases/cubes
              console.log(
                "SELECTED CONNECTION",
                connection
              );
          handleSelectConnection(connection);
            }}
            onConnectionCreated={(connection) => {
              setConnections(old => [
                ...old,
                connection
              ]);
            }}
          onClose={() =>
            setConnectionsOpen(false)
          }
          />
        </Modal>
        {connections.length > 0 && (
        <Modal
          opened={reportDesignerOpen}
          onClose={() =>
            setReportDesignerOpen(false)
          }
          centered
          size="50%"
        >
          <ReportDesigner
            connections={connections}
            selectedConnection={selectedConnection}
            selectedDatabase={selectedDatabase}
            selectedCube={selectedCube}
            onRunReport={handleRunReport}
          />
        </Modal>
        )}

      {reportResponse && selectedConnection && (
                          <div>
                          <Stack gap="xs" mt={5}/>
<Paper
  withBorder
  radius="md"
  px="md"
  py="xs"
  shadow="xs"
>
  <Group gap="xl" wrap="nowrap">

    <Group gap="sm">
      <ThemeIcon size={34} variant="light" radius="md">
        <IconDatabase size={22} stroke={1.8} />
      </ThemeIcon>

      <div>
        <Text size="xs" c="dimmed">
          Database
        </Text>

        <Text c="blue" size="sm" fw={600}>
            {lastReportRequest?.databaseName ?? "—"}
        </Text>
      </div>
    </Group>

    <Divider orientation="vertical" />

    <Group gap="sm">
      <ThemeIcon size={34} variant="light" radius="md">
        <IconCube size={22} stroke={1.8} />
      </ThemeIcon>

      <div>
        <Text size="xs" c="dimmed">
          Cube
        </Text>

        <Text c="blue"  size="sm" fw={600}>
            {lastReportRequest?.cubeName ?? "—"}
        </Text>
      </div>
    </Group>

  </Group>
</Paper>
<Paper
    withBorder
    radius="md"
    shadow="xs"
    mt="xs"
    mb="xs"
    style={{ overflow: "hidden" }}
>
          <div
            style={{
              marginTop: "8px",
              marginBottom: "15px"
            }}
          >
            <DataGrid
              className="palooca-grid palooca-blue-grid"
              с="blue"
              sx={{
                borderRadius: '12px',
                overflow: 'hidden',
              }}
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
                         </Paper>
            <div>
            <ReportDataGrid
              reportTable={reportResponse.table}
              connectionId={selectedConnection.id}
              databaseName={reportResponse.request.servDB}
              cubeName={reportResponse.request.cubeName}
              onDrillDown={drillDown}
              onRecalculate={handleRecalculate}
            />
            </div>
                        </div>
            )}

    </div>
  )
}
export default App;