import { useEffect, useState } from "react";

type ReportRow = {
  name: string;
  values: number[];
};

type ReportTable = {
  columns: string[];
  rows: ReportRow[];
};

function sales_by_store() {
  const [report, setReport] = useState<ReportTable | null>(null);

  useEffect(() => {
    fetch(
      "http://localhost:7050/api/report/store-columns" +
        "?connectionId=1" +
        "&databaseName=Foodmart-CH-1998" +
        "&cubeName=Sales-1998"
    )
      .then((r) => r.json())
      .then(setReport);
  }, []);

  if (!report) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Sales by Store</h1>

      <table>
        <thead>
          <tr>
            <th>Measure</th>
            {report.columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {report.rows.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>

              {row.values.map((value, index) => (
                <td key={index}>{value}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

//export default App;