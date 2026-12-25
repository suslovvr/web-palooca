export type PaloocaConnection = {
  id: number;
  name: string;
  host: string;
  username: string;
    writeBackConnectionId: number | null;
};

export type PaloocaConnectionRequest = {
  name: string;
  host: string;
  username: string;
  password: string;
    writeBackConnectionId: number | null;
};