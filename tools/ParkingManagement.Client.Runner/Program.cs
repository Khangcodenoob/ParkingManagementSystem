using System.Diagnostics;

var root = FindSolutionRoot(Directory.GetCurrentDirectory());
if (root is null)
{
    Console.Error.WriteLine("Cannot find solution root.");
    return 1;
}

var clientPath = Path.Combine(root, "client");
if (!Directory.Exists(clientPath))
{
    Console.Error.WriteLine($"Client folder not found: {clientPath}");
    return 1;
}

// Prefer running Vite via node directly. On some machines, invoking npm.cmd resolves to a
// broken copy under client/node_modules/npm and fails with MODULE_NOT_FOUND for npm-cli.js.
var viteJs = Path.Combine(clientPath, "node_modules", "vite", "bin", "vite.js");
ProcessStartInfo startInfo;

if (File.Exists(viteJs))
{
    startInfo = new ProcessStartInfo
    {
        FileName = "node",
        Arguments = $"\"{viteJs}\"",
        WorkingDirectory = clientPath,
        UseShellExecute = false,
        RedirectStandardOutput = true,
        RedirectStandardError = true,
        CreateNoWindow = false
    };
}
else
{
    // Fallback: cmd wraps PATH correctly for global npm when node_modules is missing.
    startInfo = new ProcessStartInfo
    {
        FileName = "cmd.exe",
        Arguments = "/c npm run dev",
        WorkingDirectory = clientPath,
        UseShellExecute = false,
        RedirectStandardOutput = true,
        RedirectStandardError = true,
        CreateNoWindow = false
    };
    Console.WriteLine("Vite not found under client/node_modules. Run: cd client && npm install");
}

using var process = new Process { StartInfo = startInfo, EnableRaisingEvents = true };
process.OutputDataReceived += (_, e) =>
{
    if (!string.IsNullOrWhiteSpace(e.Data))
    {
        Console.WriteLine($"[client] {e.Data}");
    }
};
process.ErrorDataReceived += (_, e) =>
{
    if (!string.IsNullOrWhiteSpace(e.Data))
    {
        Console.Error.WriteLine($"[client] {e.Data}");
    }
};

Console.WriteLine($"Starting frontend in: {clientPath}");

if (!process.Start())
{
    Console.Error.WriteLine("Failed to start Vite dev server.");
    return 1;
}

process.BeginOutputReadLine();
process.BeginErrorReadLine();

Console.WriteLine("Frontend dev server is running. Press Ctrl+C to stop.");

Console.CancelKeyPress += (_, eventArgs) =>
{
    eventArgs.Cancel = true;
    TryStopProcess(process);
};

await process.WaitForExitAsync();
return process.ExitCode;

static string? FindSolutionRoot(string startDirectory)
{
    var current = new DirectoryInfo(startDirectory);
    while (current is not null)
    {
        var slnPath = Path.Combine(current.FullName, "ParkingManagementSystem.sln");
        if (File.Exists(slnPath))
        {
            return current.FullName;
        }

        current = current.Parent;
    }

    return null;
}

static void TryStopProcess(Process process)
{
    try
    {
        if (!process.HasExited)
        {
            process.Kill(entireProcessTree: true);
        }
    }
    catch
    {
        // Ignore cleanup errors on shutdown.
    }
}
