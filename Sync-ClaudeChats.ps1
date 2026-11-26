<#
.SYNOPSIS
  Copies Claude desktop (Code tab) chats - including side chats - from the account
  with the most recent activity to every other account signed in on this PC.

.DESCRIPTION
  The Claude desktop app keeps each account's chat list in its own folder:
      ...\claude-code-sessions\<account-id>\<org-id>\local_<id>.json
  The conversation transcripts themselves live in %USERPROFILE%\.claude\projects,
  which all accounts on this Windows user already share. So copying the session
  files into the other account's folder makes the chats (and side chats) show up there.

  - Source = the account folder whose chats changed most recently.
  - Chats missing in the other account are copied.
  - Chats present in both are overwritten only when the source copy is newer.
  - Nothing is ever deleted. Any file that gets overwritten is backed up first to
    %USERPROFILE%\ClaudeChatSyncBackups\<timestamp>\.
  - Archived chats stay archived.

  An account only gets a folder after you sign into it in the app at least once.

.PARAMETER DryRun
  Show what would be copied without changing anything.

.EXAMPLE
  .\Sync-ClaudeChats.ps1 -DryRun
  .\Sync-ClaudeChats.ps1
#>
[CmdletBinding()]
param(
    [switch]$DryRun,
    # Optional: point at a specific claude-code-sessions folder instead of auto-detecting.
    [string]$SessionsRoot
)

$ErrorActionPreference = 'Stop'

function Get-SessionRoots {
    if ($SessionsRoot) { return Get-Item $SessionsRoot }
    $candidates = @()
    $candidates += Get-ChildItem "$env:LOCALAPPDATA\Claude-Data\*\claude-code-sessions" -Directory -ErrorAction SilentlyContinue
    $candidates += Get-ChildItem "$env:LOCALAPPDATA\Packages\Claude_*\LocalCache\Roaming\Claude\claude-code-sessions" -Directory -ErrorAction SilentlyContinue
    $candidates += Get-Item "$env:APPDATA\Claude\claude-code-sessions" -ErrorAction SilentlyContinue
    $candidates | Where-Object { $_ } | Sort-Object FullName -Unique
}

function Get-SessionActivity([System.IO.FileInfo]$file) {
    # Prefer the app's own activity timestamp; fall back to the file's write time.
    try {
        $j = Get-Content $file.FullName -Raw | ConvertFrom-Json
        foreach ($k in 'lastActivityAt', 'lastTurnEdgeAt', 'createdAt') {
            if ($j.$k) { return [int64]$j.$k }
        }
    } catch { }
    return [int64]([DateTimeOffset]$file.LastWriteTimeUtc).ToUnixTimeMilliseconds()
}

function Read-ArchivedIndex([string]$path) {
    if (Test-Path $path) {
        try {
            $idx = Get-Content $path -Raw | ConvertFrom-Json
            return @($idx.archived | Where-Object { $_ })
        } catch { }
    }
    return @()
}

# ---- Find every account/org folder --------------------------------------------
$accounts = @()
foreach ($root in Get-SessionRoots) {
    # When you switch accounts the app can leave empty folders that pair one account's
    # ID with the other's. The real pairs are listed (reversed) under
    # local-agent-mode-sessions\skills-plugin\<b>\<a>, so use that to tell them apart.
    $realPairs = @{}
    $skills = Join-Path $root.Parent.FullName 'local-agent-mode-sessions\skills-plugin'
    foreach ($b in Get-ChildItem $skills -Directory -ErrorAction SilentlyContinue) {
        foreach ($a in Get-ChildItem $b.FullName -Directory -ErrorAction SilentlyContinue) {
            $realPairs["$($a.Name)\$($b.Name)"] = $true
        }
    }

    foreach ($acct in Get-ChildItem $root.FullName -Directory) {
        foreach ($org in Get-ChildItem $acct.FullName -Directory) {
            $sessions = @(Get-ChildItem $org.FullName -Filter 'local_*.json' -File)
            $isReal = ($realPairs.Count -eq 0) -or $realPairs.ContainsKey("$($acct.Name)\$($org.Name)") -or ($sessions.Count -gt 0)
            if (-not $isReal) {
                Write-Verbose "Skipping leftover folder $($acct.Name)\$($org.Name)"
                continue
            }
            $latest = 0
            foreach ($s in $sessions) {
                $t = Get-SessionActivity $s
                if ($t -gt $latest) { $latest = $t }
            }
            $accounts += [pscustomobject]@{
                Label    = "$($acct.Name.Substring(0,8))/$($org.Name.Substring(0,8))"
                Path     = $org.FullName
                Sessions = $sessions
                Latest   = $latest
            }
        }
    }
}

if ($accounts.Count -eq 0) {
    Write-Host "No Claude chat folders found on this PC." -ForegroundColor Yellow
    exit 1
}

Write-Host "Accounts found:"
foreach ($a in $accounts | Sort-Object Latest -Descending) {
    $when = if ($a.Latest) { [DateTimeOffset]::FromUnixTimeMilliseconds($a.Latest).LocalDateTime } else { 'never' }
    Write-Host ("  {0}  {1,3} chats  last activity {2}" -f $a.Label, $a.Sessions.Count, $when)
}

if ($accounts.Count -lt 2) {
    Write-Host ""
    Write-Host "Only one account has chats on this PC. Sign into the other account in the Claude app once," -ForegroundColor Yellow
    Write-Host "open the Code tab so it creates its folder, then run this script again." -ForegroundColor Yellow
    exit 0
}

$source  = $accounts | Sort-Object Latest -Descending | Select-Object -First 1
$targets = $accounts | Where-Object { $_.Path -ne $source.Path }
Write-Host ""
Write-Host "Copying from $($source.Label) (most recent activity)" -ForegroundColor Cyan

$sourceArchived = Read-ArchivedIndex (Join-Path $source.Path 'archived-sessions.idx')
$backupDir = Join-Path $env:USERPROFILE ("ClaudeChatSyncBackups\" + (Get-Date -Format 'yyyyMMdd-HHmmss'))

foreach ($t in $targets) {
    Write-Host ""
    Write-Host "-> $($t.Label)" -ForegroundColor Cyan
    $copied = 0; $updated = 0; $skipped = 0
    $copiedIds = @()

    foreach ($s in $source.Sessions) {
        $dest = Join-Path $t.Path $s.Name
        $id   = [IO.Path]::GetFileNameWithoutExtension($s.Name)

        if (Test-Path $dest) {
            $srcTime = Get-SessionActivity $s
            $dstTime = Get-SessionActivity (Get-Item $dest)
            if ($srcTime -le $dstTime) { $skipped++; continue }

            Write-Host "   update  $id"
            if (-not $DryRun) {
                $bk = Join-Path $backupDir (Split-Path $t.Path -Leaf)
                New-Item -ItemType Directory -Force $bk | Out-Null
                Copy-Item $dest (Join-Path $bk $s.Name) -Force
                Copy-Item $s.FullName $dest -Force
            }
            $updated++
        } else {
            Write-Host "   copy    $id"
            if (-not $DryRun) { Copy-Item $s.FullName $dest }
            $copied++
        }
        $copiedIds += $id
    }

    # Keep archived chats archived in the other account too.
    $toArchive = @($copiedIds | Where-Object { $sourceArchived -contains $_ })
    if ($toArchive.Count -gt 0) {
        $idxPath = Join-Path $t.Path 'archived-sessions.idx'
        $merged  = @((Read-ArchivedIndex $idxPath) + $toArchive | Select-Object -Unique)
        if (-not $DryRun) {
            if (Test-Path $idxPath) {
                $bk = Join-Path $backupDir (Split-Path $t.Path -Leaf)
                New-Item -ItemType Directory -Force $bk | Out-Null
                Copy-Item $idxPath (Join-Path $bk 'archived-sessions.idx') -Force
            }
            $json = (@{ v = 1; archived = $merged } | ConvertTo-Json -Compress)
            [IO.File]::WriteAllText($idxPath, $json, (New-Object System.Text.UTF8Encoding($false)))
        }
        Write-Host "   kept $($toArchive.Count) archived chat(s) archived"
    }

    Write-Host ("   {0} new, {1} updated, {2} already up to date" -f $copied, $updated, $skipped)
}

Write-Host ""
if ($DryRun) {
    Write-Host "Dry run only - nothing was changed. Run without -DryRun to copy." -ForegroundColor Yellow
} else {
    Write-Host "Done. Switch accounts (or restart Claude) to see the chats." -ForegroundColor Green
    if (Test-Path $backupDir) { Write-Host "Overwritten files were backed up to $backupDir" }
}
