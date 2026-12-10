import type {
  WebMCPStatus as RegistrationStatus,
} from "../webmcp/types";

interface WebMCPStatusProps {
  status: RegistrationStatus;
  registeredTools: string[];
  error: string | null;
}

const statusMessages: Record<
  RegistrationStatus,
  string
> = {
  checking: "Checking WebMCP support...",
  unsupported: "Fallback Mode",
  registering: "Registering WebMCP tools...",
  registered: "WebMCP Agent Ready",
  error: "WebMCP Registration Failed",
};

const statusColors: Record<
  RegistrationStatus,
  string
> = {
  checking: "#94a3b8",
  unsupported: "#fbbf24",
  registering: "#38bdf8",
  registered: "#4ade80",
  error: "#f87171",
};

function WebMCPStatus({
  status,
  registeredTools,
  error,
}: WebMCPStatusProps) {
  return (
    <section
      className="panel"
      aria-live="polite"
      style={{
        marginBottom: "20px",
      }}
    >
      <div className="section-heading">
        <h2>WebMCP Agent Interface</h2>

        <strong
          style={{
            color: statusColors[status],
            fontSize: "13px",
          }}
        >
          {statusMessages[status]}
        </strong>
      </div>

      {status === "unsupported" && (
        <p className="muted">
          Native WebMCP is unavailable in
          this browser. The evidence dashboard
          and local Chat Copilot remain fully
          functional.
        </p>
      )}

      {status === "checking" && (
        <p className="muted">
          Checking browser compatibility.
        </p>
      )}

      {status === "registering" && (
        <p className="muted">
          Registering the three mandatory
          WebMCP tools.
        </p>
      )}

      {status === "registered" && (
        <>
          <p className="muted">
            {registeredTools.length}/3 tools
            registered successfully.
          </p>

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Permission</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {registeredTools.map(
                  (name) => (
                    <tr key={name}>
                      <td>{name}</td>

                      <td>
                        {name ===
                        "draftCommunityAppeal"
                          ? "Write with consent"
                          : "Read-only"}
                      </td>

                      <td
                        style={{
                          color: "#4ade80",
                        }}
                      >
                        Registered
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {status === "error" && (
        <>
          <p
            style={{
              color: "#f87171",
            }}
          >
            {error}
          </p>

          <p className="muted">
            Native tool registration failed.
            The local Chat Copilot is still
            available.
          </p>
        </>
      )}
    </section>
  );
}

export default WebMCPStatus;
