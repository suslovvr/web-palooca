import { useState } from "react";

import {
  ActionIcon,
  Button,
  Group,
  Modal,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  Title
} from "@mantine/core";

import ConnectionForm from "./ConnectionForm";

import type {
  PaloocaConnection
} from "../types";


type Props = {
  connections: PaloocaConnection[];

  selectedConnection:
    PaloocaConnection | null;

  onSelect: (
    connection: PaloocaConnection
  ) => void;

  onCreated: (
    connection: PaloocaConnection
  ) => void;
};


export default function ConnectionManager({
  connections,
  selectedConnection,
  onSelect,
  onCreated
}: Props) {

  const [createOpen, setCreateOpen] =
    useState(false);

  return (
    <>
      <Paper
        withBorder
        radius="md"
        p="lg"
        maw={620}
      >
        <Group
          justify="space-between"
          mb="md"
        >
          <div>
            <Title order={3}>
              Connections
            </Title>

            <Text
              size="sm"
              c="dimmed"
            >
              OLAP / XMLA servers
            </Text>
          </div>

          <Button
            onClick={() =>
              setCreateOpen(true)
            }
          >
            + New connection
          </Button>
        </Group>


        <Stack gap="xs">

          {connections.length === 0 && (
            <Text
              c="dimmed"
              size="sm"
            >
              No connections configured
            </Text>
          )}

          {connections.map(connection => {

            const selected =
              selectedConnection?.id ===
              connection.id;

            return (
              <Paper
                key={connection.id}
                withBorder
                radius="md"
                p="sm"
                onClick={() =>
                  onSelect(connection)
                }
                style={{
                  cursor: "pointer",
                  backgroundColor: selected
                    ? "var(--mantine-color-blue-light)"
                    : undefined
                }}
              >
                <Group
                  wrap="nowrap"
                  justify="space-between"
                >

                  <Group
                    wrap="nowrap"
                    gap="sm"
                    style={{
                      minWidth: 0
                    }}
                  >

                    <ThemeIcon
                      size={12}
                      radius="xl"
                      color="green"
                    />

                    <div
                      style={{
                        minWidth: 0
                      }}
                    >
                      <Text
                        fw={600}
                        truncate
                      >
                        {connection.name}
                      </Text>

                      <Text
                        size="sm"
                        c="dimmed"
                        truncate
                      >
                        {connection.host}
                      </Text>

                      <Text
                        size="xs"
                        c="dimmed"
                      >
                        {connection.username}
                        {" · "}
                        port {connection.port}
                      </Text>
                    </div>

                  </Group>


                  {selected && (
                    <Text
                      size="xs"
                      fw={600}
                      c="blue"
                    >
                      Selected
                    </Text>
                  )}

                </Group>
              </Paper>
            );
          })}

        </Stack>
      </Paper>


      <Modal
        opened={createOpen}
        onClose={() =>
          setCreateOpen(false)
        }
        title="New connection"
        centered
        size="lg"
      >
        <ConnectionForm
          onCreated={(connection) => {

            onCreated(connection);

            setCreateOpen(false);
          }}
        />
      </Modal>
    </>
  );
}