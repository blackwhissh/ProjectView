# Run only against the isolated universecheck Compose project.
param([string]$EnvFile=".tools/check.env")
$ErrorActionPreference="Stop"
function Invoke-CheckCompose {
    docker compose --env-file $EnvFile -p universecheck @args
    if($LASTEXITCODE -ne 0){throw "Compose operation failed"}
}
$port=Invoke-CheckCompose port web 3000
if($port -ne "127.0.0.1:3300"){throw "Expected the isolated web service on 127.0.0.1:3300"}
$api="http://127.0.0.1:3300/api/v1"
$login="$([guid]::NewGuid())@example.com"
$me=Invoke-RestMethod "$api/auth/me" -SessionVariable browser
$body=@{email=$login;password=[guid]::NewGuid().ToString()}|ConvertTo-Json
Invoke-RestMethod "$api/auth/register" -WebSession $browser -Method Post -Headers @{'X-CSRF-TOKEN'=$me.csrf} -Body $body -ContentType application/json
$me=Invoke-RestMethod "$api/auth/me" -WebSession $browser
if($me.user -ne $login){throw "Session setup failed"}
$db="restore_"+[guid]::NewGuid().ToString('N')
try {
    Invoke-CheckCompose restart api
    $ready=$false
    for($i=0;$i -lt 45;$i++){
        Start-Sleep 1
        try{$me=Invoke-RestMethod "$api/auth/me" -WebSession $browser -TimeoutSec 4;$ready=$true;break}
        catch{continue}
    }
    if(!$ready -or $me.user -ne $login){throw "Redis session did not survive API restart"}
    Write-Output "Session restored after API restart"
    Invoke-CheckCompose exec -T db createdb -U universe $db
    try {
        Invoke-CheckCompose exec -T db sh -ec "pg_dump -U universe -Fc universe | pg_restore --exit-on-error -U universe -d $db"
        $count=Invoke-CheckCompose exec -T db psql -U universe -At -d $db -c "select count(*) from member_account where email='$login'"
        if($count -ne '1'){throw "Account missing from restored database"}
        Write-Output "Restored database contains the test account"
    } finally {
        if($db -match '^restore_[a-f0-9]{32}$'){Invoke-CheckCompose exec -T db dropdb -U universe $db}
    }
} finally {
    if($me.user -eq $login){
        Invoke-RestMethod "$api/auth/me" -WebSession $browser -Method Delete -Headers @{'X-CSRF-TOKEN'=$me.csrf}
    }
}
