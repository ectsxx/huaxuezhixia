$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot 'site'
$bundle = Join-Path $PSScriptRoot '参赛材料'
[void][IO.Directory]::CreateDirectory($bundle)
function Read-Asset([string]$name) {
    return [IO.File]::ReadAllText((Join-Path $root $name))
}
function Get-Image([string]$name,[string]$mime='image/webp') {
    $data = [IO.File]::ReadAllBytes((Join-Path $root $name))
    return 'data:' + $mime + ';base64,' + [Convert]::ToBase64String($data)
}
$html = Read-Asset 'index.html'
$html = $html.Replace('lamp.svg',(Get-Image 'lamp.svg' 'image/svg+xml'))
foreach($tag in [regex]::Matches($html,'<link rel="stylesheet" href="([\w.]+)">')) {
    $html=$html.Replace($tag.Value,'<style>'+(Read-Asset $tag.Groups[1].Value)+'</style>')
}
foreach($tag in [regex]::Matches($html,'<script src="([\w.]+)"></script>')) {
    $js = Read-Asset $tag.Groups[1].Value
    if($tag.Groups[1].Value -eq 'game.js'){
        $art=0..2 | ForEach-Object {Get-Image "zone$_.webp"}
        $js = $js.Replace("url(zone'+zone+'.webp)","url('+offlineViews[zone]+')")
        $js = $js.Replace('afterglow.webp',(Get-Image 'afterglow.webp'))
        $js = 'const offlineViews=' + ($art | ConvertTo-Json -Compress) + ';' + $js
        $js = $js.Replace("user||'登录 / 注册'","user||'离线演示'").Replace('游客进度保存在本机，注册后可同步。','离线演示 · 游客进度保存在本机。')
        $js = $js.Replace("if(a==='account'||a==='rank'){","if(a==='account'||a==='rank'){sheet('offline','离线演示','<p class=lead>本地可以游玩全部十二站。要使用账号、云存档和排行榜，请打开联网版。</p><div class=actions><a style=color:var(--gold) href=https://huaxuezhixia.pages.dev/ target=_blank rel=noopener>打开联网版 ↗</a></div>',from);return;")
    }
    $html=$html.Replace($tag.Value,'<script>'+$js+'</script>')
}
$out=Join-Path $bundle '化学之下·星灯计划（离线版）.html'
[IO.File]::WriteAllText($out,$html,[Text.UTF8Encoding]::new($false))
Copy-Item -LiteralPath (Join-Path $PSScriptRoot '参赛设计说明.txt') -Destination $bundle
Get-Item -LiteralPath $out | Select-Object Name,Length
