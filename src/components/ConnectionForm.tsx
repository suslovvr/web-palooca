import { useState } from "react";
import {
  Button,
  Group,
  Divider,
  ThemeIcon,
  SimpleGrid,
  Select,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title
} from "@mantine/core";
import { IconDatabase, IconServer, IconShieldCheck, IconPencil, IconPlus } from "@tabler/icons-react";
import type { PaloocaConnection, PaloocaConnectionRequest } from "../types";

type Props = {
  connections: PaloocaConnection[];
  onCreated: (connection: PaloocaConnection) => void;
  onClose: () => void;
};

export default function ConnectionForm({ connections, onCreated , onClose}: Props) {
  const [form, setForm] = useState<PaloocaConnectionRequest>({
    name: "",
    host: "http://192.168.1.10:7080/xmla/",
    username: "ADMIN",
    password: "",
    writeBackConnectionId: null
  });

  const [error, setError] = useState<string | null>(null);
  const canCreate = form.name.trim().length > 0;
  const [submitted, setSubmitted] = useState(false);

    const writeBackOptions = connections
      .filter(c => c.host !== form.host)
      .map(c => ({
        value: String(c.id),
        label: c.name
      }));

  function updateField(
    field: keyof PaloocaConnectionRequest,
    value: string | number
  ) {
    setForm({
      ...form,
      [field]: value
    });
  }

  async function createConnection() {
     setSubmitted(true);
      if (!canCreate) {
        return;
      }
    setError(null);

    const response = await fetch(
      "http://localhost:7050/palooca/connection/create",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      }
    );

    if (!response.ok) {
      setError(`HTTP ${response.status}`);
      return;
    }

    const connection: PaloocaConnection = await response.json();
    onCreated(connection);

  }

  return (
    <Paper withBorder radius="md" p="md" ta="left" shadow="xs">
      <Stack gap="sm">
        <Group gap="sm" wrap="nowrap">
          <ThemeIcon size={42} radius="md" variant="light" color="blue">
            <IconDatabase size={28} stroke={1.8} />
          </ThemeIcon>
          <div>
            <Title order={3} c="blue.7">New Connection</Title>
            <Text size="xs" c="dimmed">Connect to an XMLA server</Text>
          </div>
        </Group>
        <Divider />

        <Paper withBorder radius="md" p="sm">
          <Stack gap="xs">
            <Group gap="xs" c="blue.7">
              <IconServer size={18} stroke={1.8} />
              <Text size="sm" fw={600}>Server settings</Text>
            </Group>
            <TextInput
              label="Name"
              placeholder="Connection name"
              value={form.name}
              error={submitted && !form.name.trim() ? "Connection name is required" : undefined}
              onChange={(e) => updateField("name", e.currentTarget.value)}
            />
            <TextInput
              label="XMLA endpoint"
              value={form.host}
              onChange={(e) => updateField("host", e.currentTarget.value)}
            />
          </Stack>
        </Paper>

        <Paper withBorder radius="md" p="sm">
          <Stack gap="xs">
            <Group gap="xs" c="blue.7">
              <IconShieldCheck size={18} stroke={1.8} />
              <Text size="sm" fw={600}>Authentication</Text>
            </Group>
            <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
              <TextInput
                label="Username"
                value={form.username}
                onChange={(e) => updateField("username", e.currentTarget.value)}
              />
              <PasswordInput
                label="Password"
                value={form.password}
                onChange={(e) => updateField("password", e.currentTarget.value)}
              />
            </SimpleGrid>
          </Stack>
        </Paper>

        <Paper withBorder radius="md" p="sm">
          <Stack gap="xs">
            <Group gap="xs" c="blue.7">
              <IconPencil size={18} stroke={1.8} />
              <Text size="sm" fw={600}>Write-back settings</Text>
            </Group>
            <Select
              label="Write-back connection"
              placeholder="None"
              description="Optional connection for storing report changes."
              clearable
              data={writeBackOptions}
              value={form.writeBackConnectionId == null ? null : String(form.writeBackConnectionId)}
              onChange={(value) => setForm({
                ...form,
                writeBackConnectionId: value == null ? null : Number(value)
              })}
            />
          </Stack>
        </Paper>

        {error && <Text c="red" size="sm">{error}</Text>}
        <Divider />
        <Group justify="flex-end">
          <Button variant="light" onClick={onClose}>Close</Button>
          <Button leftSection={<IconPlus size={18} />} onClick={createConnection}>
            Create connection
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
