import { useState } from "react";
import type { PaloocaConnection } from "../types";
import ConnectionForm from "./ConnectionForm";
import { Button, Group, Modal, Paper, Stack, Text, ThemeIcon, Title, Divider } from "@mantine/core";
import { IconLink, IconServer, IconUser, IconPencil, IconCircleCheck, IconPlus,
    IconDatabase, IconDatabaseExport  } from "@tabler/icons-react";

type Props = {
  connections: PaloocaConnection[];
  onSelect: (connection: PaloocaConnection) => void;
  onConnectionCreated: (connection: PaloocaConnection) => void;
  onClose: () => void;
};

export default function ConnectionList({ connections, onSelect, onConnectionCreated, onClose }: Props) {
  const [selectedConnection, setSelectedConnection] = useState<PaloocaConnection | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <Stack gap="sm">
      <Group gap="sm" wrap="nowrap">
        <ThemeIcon size={42} radius="md" variant="light" color="blue">
          <IconLink size={28} stroke={1.8} />
        </ThemeIcon>
        <div>
          <Title order={3} c="blue.7">Connections</Title>
          <Text size="xs" c="dimmed">Manage OLAP data sources</Text>
        </div>
      </Group>
      <Divider />
      {connections.length === 0 && (
        <Paper withBorder radius="md" p="md">
          <Text c="dimmed" ta="center" size="sm">No connections configured</Text>
        </Paper>
      )}
      {connections.map((connection) => {
        const selected = selectedConnection?.id === connection.id;
        const writeBack = connections.find(c => c.id === connection.writeBackConnectionId);
        const selectConnection = () => {
          setSelectedConnection(connection);
          onSelect(connection);
        };
        return (
          <Paper
            key={connection.id}
            withBorder radius="md" p="sm" shadow="xs"
            role="button" tabIndex={0} aria-pressed={selected}
            onClick={selectConnection}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                selectConnection();
              }
            }}
            style={{ cursor: "pointer", backgroundColor: selected ? "var(--mantine-color-blue-light)" : undefined,
              borderColor: selected ? "var(--mantine-color-blue-5)" : undefined }}
          >
            <Group gap="sm" wrap="nowrap">
<ThemeIcon
  size={38}
  radius="md"
  variant="light"
  color="blue"
>
  {connection.writeBackConnectionId != null ? (
    <IconDatabaseExport size={24} stroke={1.8} />
  ) : (
    <IconDatabase size={24} stroke={1.8} />
  )}
</ThemeIcon>
              <Stack gap={3} style={{ flex: 1, minWidth: 0 }}>
                <Text fw={600} c="blue.7">{connection.name}</Text>
                <Text size="sm" c="dimmed" style={{ overflowWrap: "anywhere" }}>{connection.host}</Text>
                <Group gap={4} c="dimmed">
                  <IconUser size={14} />
                  <Text size="xs">{connection.username}</Text>
                </Group>
                {connection.writeBackConnectionId != null && (
                  <Group gap={4} c="blue.7">
                    <IconPencil size={14} />
                    <Text size="xs">Write-back: {writeBack?.name ?? `#${connection.writeBackConnectionId}`}</Text>
                  </Group>
                )}
              </Stack>
              {selected && <ThemeIcon variant="transparent" color="blue" aria-label="Selected"><IconCircleCheck size={24} /></ThemeIcon>}
            </Group>
          </Paper>
        );
      })}
      <Divider />
      <Group justify="flex-end">
        <Button variant="light" onClick={onClose}>Close</Button>
        <Button leftSection={<IconPlus size={18} />} onClick={() => setCreateOpen(true)}>New connection</Button>
      </Group>
      <Modal opened={createOpen} onClose={() => setCreateOpen(false)} centered size="lg">
        <ConnectionForm connections={connections}
          onCreated={(connection) => {
            onConnectionCreated(connection);
            setCreateOpen(false);
          }}
          onClose={() => setCreateOpen(false)} />
      </Modal>
    </Stack>
  );
}
