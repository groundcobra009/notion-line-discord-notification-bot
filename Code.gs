// ===============================
// LINE × Notion × Googleカレンダー 自動通知Bot（画像なし最終版）
// 実行環境: Google Apps Script (V8)
// 前提: スプレッドシート上で実行（onOpenメニュー/サイドバーUI）
// 機能: 毎朝6:00に「今日の予定・今日のタスク・未処理タスク」をLINE/Discordへ自動通知
// ===============================

function onOpen(){
  SpreadsheetApp.getUi()
    .createMenu('Notifier')
    .addItem('設定を開く','showSettings')
    .addSeparator()
    .addItem('LINE通知をテスト送信','testLineNotification')
    .addItem('Discord通知をテスト送信','testDiscordNotification')
    .addSeparator()
    .addItem('トリガー再作成','installTriggerFromSettings')
    .addSeparator()
    .addItem('使い方','showUsageGuide')
    .addToUi();
}

function showSettings(){
  var html = HtmlService.createHtmlOutput(getSettingsHtml())
    .setTitle('朝6時 通知設定')
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showSidebar(html);
}

function showUsageGuide(){
  var html = HtmlService.createHtmlOutput(getUsageGuideHtml())
    .setTitle('使い方ガイド')
    .setWidth(400)
    .setSandboxMode(HtmlService.SandboxMode.IFRAME);
  SpreadsheetApp.getUi().showSidebar(html);
}

function getSettingsHtml(){
  var s=getSettings();
  var esc=function(v){return (v||'').toString().replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','\'':'&#39;'}[m];});};
  return ''+
  '<style>'+
  'body { font-family: "Google Sans", Arial, sans-serif; margin: 0; padding: 0; background: #f8f9fa; padding-bottom: 80px; }'+
  '.container { padding: 20px; }'+
  'h2 { color: #4285F4; border-bottom: 3px solid #4285F4; padding-bottom: 10px; margin-top: 0; }'+
  'h3 { color: #34A853; margin-top: 25px; margin-bottom: 15px; font-size: 16px; }'+
  'label { display: block; margin: 12px 0; color: #5f6368; font-size: 13px; font-weight: 500; }'+
  'input[type="text"], input[type="time"] { width: 100%; padding: 10px; border: 1px solid #dadce0; border-radius: 4px; font-size: 14px; box-sizing: border-box; transition: border-color 0.2s; }'+
  'input[type="text"]:focus, input[type="time"]:focus { outline: none; border-color: #4285F4; box-shadow: 0 0 0 2px rgba(66,133,244,0.1); }'+
  'input[type="checkbox"] { margin-right: 8px; width: 18px; height: 18px; vertical-align: middle; cursor: pointer; }'+
  '.checkbox-label { display: flex; align-items: center; margin: 8px 0; cursor: pointer; }'+
  '.btn-primary { background: #4285F4; color: white; border: none; padding: 12px 24px; border-radius: 4px; font-size: 14px; font-weight: 500; cursor: pointer; width: 100%; margin-top: 10px; transition: background 0.2s; }'+
  '.btn-primary:hover { background: #3367D6; }'+
  '.btn-secondary { background: #34A853; color: white; border: none; padding: 12px 24px; border-radius: 4px; font-size: 14px; font-weight: 500; cursor: pointer; width: 100%; margin-top: 10px; transition: background 0.2s; }'+
  '.btn-secondary:hover { background: #2D8E47; }'+
  '.section { background: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }'+
  '.help-text { font-size: 12px; color: #80868b; margin-top: 4px; }'+
  'hr { border: none; border-top: 1px solid #e8eaed; margin: 20px 0; }'+
  '.fixed-bottom { position: fixed; bottom: 0; left: 0; right: 0; background: white; padding: 15px 20px; box-shadow: 0 -2px 10px rgba(0,0,0,0.1); z-index: 1000; }'+
  '.fixed-bottom button { width: 100%; max-width: 400px; margin: 0 auto; display: block; }'+
  '</style>'+
  '<script>'+
  'function submitForm(form){'+
  'var obj={};'+
  'var formData=new FormData(form);'+
  'for(var pair of formData.entries()){'+
  'obj[pair[0]]=pair[1];'+
  '}'+
  'console.log("送信するデータ:", obj);'+
  'google.script.run.withSuccessHandler(showSuccessMessage).saveSettings(obj);'+
  'return false;'+
  '}'+
  'function showSuccessMessage(){'+
  'var overlay=document.createElement("div");'+
  'overlay.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000";'+
  'var box=document.createElement("div");'+
  'box.style.cssText="background:white;padding:40px;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3);text-align:center;max-width:400px";'+
  'box.innerHTML="<div style=\"font-size:64px;margin-bottom:20px\">✅</div>"+'+
  '"<div style=\"font-size:20px;font-weight:bold;color:#34A853;margin-bottom:15px\">設定を保存しました！</div>"+'+
  '"<div style=\"color:#5f6368;font-size:14px;line-height:1.8\"><p style=\"margin:10px 0\">次のステップ:</p>"+'+
  '"<p style=\"margin:5px 0\">🧪 テスト送信で動作確認</p>"+'+
  '"<p style=\"margin:5px 0\">⏰ 毎朝自動で通知が届きます</p></div>";'+
  'overlay.appendChild(box);'+
  'document.body.appendChild(overlay);'+
  'setTimeout(function(){document.body.removeChild(overlay);},2500);'+
  '}'+
  '</script>'+
  '<div class="container">'+
  '<h2>⚙️ 朝6時 通知設定</h2>'+
  '<form onsubmit="return submitForm(this);">'+
  
  '<div class="section">'+
  '<h3>🔑 必須設定</h3>'+
  '<label>Notion Integration Secret<br><input type="text" name="NOTION_TOKEN" value="'+esc(s.NOTION_TOKEN)+'" placeholder="secret_..."><div class="help-text">Notion Integration ページで作成したシークレットトークン</div></label>'+
  '<label>Notion Database ID<br><input type="text" name="NOTION_DB_ID" value="'+esc(s.NOTION_DB_ID)+'" placeholder="32桁の英数字"><div class="help-text">NotionデータベースURLの32桁ID部分</div></label>'+
  '<label>Google Calendar ID<br><input type="text" name="CALENDAR_ID" value="'+esc(s.CALENDAR_ID||'primary')+'" placeholder="primary または カレンダーID"><div class="help-text">"primary" でデフォルトカレンダー、または特定のカレンダーID</div></label>'+
  '<label>LINE Channel Access Token（長期）<br><input type="text" name="LINE_TOKEN" value="'+esc(s.LINE_TOKEN)+'" placeholder="LINE Token"><div class="help-text">LINE Developersコンソールで取得</div></label>'+
  '<label>LINE User ID（通知先）<br><input type="text" name="LINE_USER_ID" value="'+esc(s.LINE_USER_ID)+'" placeholder="U..."><div class="help-text">通知を送りたいユーザーのID</div></label>'+
  '<label>Discord Webhook URL<br><input type="text" name="DISCORD_WEBHOOK" value="'+esc(s.DISCORD_WEBHOOK)+'" placeholder="https://discord.com/api/webhooks/..."><div class="help-text">Discordサーバー設定から作成</div></label>'+
  '</div>'+
  
  '<div class="section">'+
  '<h3>📝 Notionプロパティ設定</h3>'+
  '<label>タイトルプロパティ名<br><input type="text" name="PROP_TITLE" value="'+esc(s.PROP_TITLE||'Name')+'" placeholder="Name"></label>'+
  '<label>ステータスプロパティ名<br><input type="text" name="PROP_STATUS" value="'+esc(s.PROP_STATUS||'Status')+'" placeholder="Status"></label>'+
  '<label>日付プロパティ名<br><input type="text" name="PROP_DATE" value="'+esc(s.PROP_DATE||'Date')+'" placeholder="Date"></label>'+
  '<label>「未完了」のステータス名<br><input type="text" name="STATUS_INCOMPLETE" value="'+esc(s.STATUS_INCOMPLETE||'未着手')+'" placeholder="未着手"></label>'+
  '<label>「未処理」のステータス名<br><input type="text" name="STATUS_INBOX" value="'+esc(s.STATUS_INBOX||'未着手')+'" placeholder="未着手"></label>'+
  '</div>'+
  
  '<div class="section">'+
  '<h3>🔔 通知ON/OFF</h3>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_ALL" '+(s.ENABLE_ALL!=="false"?'checked':'')+'>全体ON</label>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_LINE" '+(s.ENABLE_LINE!=="false"?'checked':'')+'>LINE送信</label>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_DISCORD" '+(s.ENABLE_DISCORD!=="false"?'checked':'')+'>Discord送信</label>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_CAL" '+(s.ENABLE_CAL!=="false"?'checked':'')+'>今日の予定を送る</label>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_TODAY" '+(s.ENABLE_TODAY!=="false"?'checked':'')+'>今日のタスクを送る</label>'+
  '<label class="checkbox-label"><input type="checkbox" name="ENABLE_INBOX" '+(s.ENABLE_INBOX!=="false"?'checked':'')+'>未処理タスクを送る</label>'+
  '</div>'+
  
  '<div class="section">'+
  '<h3>⏰ トリガー設定</h3>'+
  '<label>LINE送信時刻（JST）<br><input type="text" name="TRIGGER_TIME" value="'+esc(s.TRIGGER_TIME||'06:00')+'" placeholder="06:00"><div class="help-text">HH:MM形式で入力（例: 06:00）</div></label>'+
  '<div class="help-text" style="margin-top:15px;padding:10px;background:#e8f5e9;border-radius:4px;">🔔 Discord通知は毎日 <strong>12:00, 15:00, 20:00</strong> に自動送信されます</div>'+
  '</div>'+
  '</form>'+
  '</div>'+
  '<div class="fixed-bottom">'+
  '<button type="button" onclick="submitForm(document.querySelector(\'form\'));" class="btn-primary">💾 保存してトリガー更新</button>'+
  '</div>'+
  '<script>'+
  'function showTestMessage(){'+
  'var overlay=document.createElement("div");'+
  'overlay.style.cssText="position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:10000";'+
  'var box=document.createElement("div");'+
  'box.style.cssText="background:white;padding:40px;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.3);text-align:center;max-width:400px";'+
  'box.innerHTML="<div style=\\"font-size:64px;margin-bottom:20px\\">📤</div>"+'+
  '"<div style=\\"font-size:20px;font-weight:bold;color:#4285F4;margin-bottom:15px\\">テスト送信を実行しました</div>"+'+
  '"<div style=\\"color:#5f6368;font-size:14px;line-height:1.8\\">"+'+
  '"<p style=\\"margin:10px 0\\">LINEとDiscordを確認してください</p>"+'+
  '"<p style=\\"margin:5px 0;font-size:12px;color:#80868b\\">ログを確認: 拡張機能 → Apps Script → 実行ログ</p></div>";'+
  'overlay.appendChild(box);'+
  'document.body.appendChild(overlay);'+
  'setTimeout(function(){document.body.removeChild(overlay);},3000);'+
  '}'+
  '</script>';
}

function saveSettings(obj){
  console.log('=== saveSettings 開始 ===');
  console.log('受信したデータ:', JSON.stringify(obj));
  
  var p=PropertiesService.getScriptProperties();
  var current = p.getProperties();
  
  // チェックボックスのキー一覧
  var checkboxKeys = ['ENABLE_ALL', 'ENABLE_LINE', 'ENABLE_DISCORD', 'ENABLE_CAL', 'ENABLE_TODAY', 'ENABLE_INBOX'];
  
  // チェックボックスの値を先にすべてfalseに設定
  checkboxKeys.forEach(function(k){
    p.setProperty(k, 'false');
  });
  
  // フォームから送られた値を保存（チェックされているものは'on'、テキストはそのまま）
  Object.keys(obj||{}).forEach(function(k){
    var value = obj[k];
    console.log('保存: ' + k + ' = ' + value);
    // チェックボックスの場合、'on'を'true'に変換
    if(checkboxKeys.indexOf(k) >= 0){
      p.setProperty(k, 'true');
    } else {
      p.setProperty(k, value);
    }
  });
  
  console.log('=== 保存後のプロパティ ===');
  var saved = p.getProperties();
  console.log('DISCORD_WEBHOOK:', saved.DISCORD_WEBHOOK);
  console.log('LINE_TOKEN:', saved.LINE_TOKEN);
  console.log('NOTION_TOKEN:', saved.NOTION_TOKEN);
  
  installTriggerFromSettings();
  console.log('=== saveSettings 完了 ===');
}

function getSettings(){
  var p=PropertiesService.getScriptProperties();
  var all=p.getProperties();
  var defaults={
    ENABLE_ALL:'true',ENABLE_LINE:'true',ENABLE_DISCORD:'true',
    ENABLE_CAL:'true',ENABLE_TODAY:'true',ENABLE_INBOX:'true',
    TRIGGER_TIME:'06:00',
    PROP_TITLE:'Name',PROP_STATUS:'Status',PROP_DATE:'Date',
    STATUS_INCOMPLETE:'未着手',STATUS_INBOX:'未着手',
    CALENDAR_ID:'primary'
  };
  Object.keys(defaults).forEach(function(k){ if(!(k in all)) all[k]=defaults[k]; });
  return all;
}

function installTriggerFromSettings(){
  deleteAllTimeTriggers_();
  var s=getSettings();
  
  // LINE通知トリガー（朝6時）
  var lineTime=(s.TRIGGER_TIME||'06:00').split(':');
  var lineHour=parseInt(lineTime[0],10)||6;
  var lineMin=parseInt(lineTime[1],10)||0;
  ScriptApp.newTrigger('sendLineNotification')
    .timeBased().atHour(lineHour).nearMinute(lineMin)
    .everyDays(1).inTimezone('Asia/Tokyo').create();
  
  // Discord通知トリガー（12時、15時、20時）
  ScriptApp.newTrigger('sendDiscordNotification')
    .timeBased().atHour(12).nearMinute(0)
    .everyDays(1).inTimezone('Asia/Tokyo').create();
  
  ScriptApp.newTrigger('sendDiscordNotification')
    .timeBased().atHour(15).nearMinute(0)
    .everyDays(1).inTimezone('Asia/Tokyo').create();
  
  ScriptApp.newTrigger('sendDiscordNotification')
    .timeBased().atHour(20).nearMinute(0)
    .everyDays(1).inTimezone('Asia/Tokyo').create();
}

function deleteAllTimeTriggers_(){
  ScriptApp.getProjectTriggers().forEach(function(tr){
    var fn = tr.getHandlerFunction();
    if(fn==='sendLineNotification' || fn==='sendDiscordNotification') {
      ScriptApp.deleteTrigger(tr);
    }
  });
}

function main(){
  // 互換性のため残しておく
  sendLineNotification();
}

function testLineNotification(){
  sendLineNotification();
  SpreadsheetApp.getUi().alert('✅ LINE通知をテスト送信しました！\n\nLINEを確認してください。');
}

function testDiscordNotification(){
  sendDiscordNotification();
  SpreadsheetApp.getUi().alert('✅ Discord通知をテスト送信しました！\n\nDiscordを確認してください。');
}

function sendLineNotification(){
  var s=getSettings();
  if(s.ENABLE_ALL==='false'){ console.log('通知全体OFFのためスキップ'); return; }
  if(s.ENABLE_CAL!=='false'){
    try{ notifyCalendar_(s); }catch(e){ console.error('Calendar通知でエラー', e); }
  }
  if(s.ENABLE_TODAY!=='false'){
    try{ notifyNotion_(s,'today','#D9730D','今日のタスク'); }catch(e){ console.error('今日タスク通知でエラー', e); }
  }
  if(s.ENABLE_INBOX!=='false'){
    try{ notifyNotion_(s,'inbox','#9065B0','未処理タスク'); }catch(e){ console.error('未処理通知でエラー', e); }
  }
}

function sendDiscordNotification(){
  var s=getSettings();
  if(s.ENABLE_ALL==='false'){ console.log('Discord通知全体OFFのためスキップ'); return; }
  if(s.ENABLE_DISCORD==='false'){ console.log('Discord通知OFFのためスキップ'); return; }
  
  console.log('=== Discord通知開始 ===');
  
  var allEmbeds = [];
  
  // 📅 今日の予定
  if(s.ENABLE_CAL!=='false'){
    var events=fetchCalendarToday_();
    if(events.length>0){
      allEmbeds.push({
        title: '📅 今日の予定 (' + events.length + '件)',
        color: 0xD3D3D3,
        fields: events.map(function(e){
          return {
            name: e.time,
            value: e.title + (e.location ? ' @ ' + e.location : ''),
            inline: false
          };
        })
      });
    }
  }
  
  // ✅ 今日のタスク
  if(s.ENABLE_TODAY!=='false'){
    var todayTasks=fetchNotionTasks_({mode:'today', settings:s});
    if(todayTasks.length>0){
      allEmbeds.push({
        title: '✅ 今日のタスク (' + todayTasks.length + '件)',
        color: 0xD9730D,
        fields: todayTasks.map(function(t){
          return {
            name: t.title,
            value: t.url && t.url!=='' ? '[Notionで開く](' + t.url + ')' : 'リンクなし',
            inline: false
          };
        })
      });
    }
  }
  
  // 📥 未処理タスク
  if(s.ENABLE_INBOX!=='false'){
    var inboxTasks=fetchNotionTasks_({mode:'inbox', settings:s});
    if(inboxTasks.length>0){
      allEmbeds.push({
        title: '📥 未処理タスク (' + inboxTasks.length + '件)',
        color: 0x9065B0,
        fields: inboxTasks.map(function(t){
          return {
            name: t.title,
            value: t.url && t.url!=='' ? '[Notionで開く](' + t.url + ')' : 'リンクなし',
            inline: false
          };
        })
      });
    }
  }
  
  if(allEmbeds.length>0){
    var now = new Date();
    var timeStr = now.getHours() + ':' + ('0'+now.getMinutes()).slice(-2);
    
    var payload = {
      content: '🔔 **通知時刻: ' + timeStr + '**',
      embeds: allEmbeds
    };
    
    try{
      var res=UrlFetchApp.fetch(s.DISCORD_WEBHOOK, {
        method:'post', 
        headers:{'Content-Type':'application/json'}, 
        payload:JSON.stringify(payload), 
        muteHttpExceptions:true
      });
      if(res.getResponseCode()>=300){ 
        console.error('Discord error', res.getResponseCode(), res.getContentText()); 
      } else {
        console.log('Discord送信完了');
      }
    }catch(e){
      console.error('Discord送信エラー: ', e);
    }
  } else {
    console.log('送信するデータがありません');
  }
  
  console.log('=== Discord通知完了 ===');
}

function notifyCalendar_(s){
  console.log('=== カレンダー通知開始 ===');
  var events=fetchCalendarToday_();
  console.log('取得したイベント数: '+events.length);
  if(!events.length){
    console.log('カレンダーイベントが0件のためスキップ');
    return;
  }
  var bubbles=events.map(function(e){ return buildLineBubble_('', e.time, e.title, e.location||'', e.url, '#D3D3D3'); });
  console.log('生成したLINEバブル数: '+bubbles.length);
  
  if(s.ENABLE_LINE!=='false'){
    console.log('LINEへ送信中...');
    try{
      sendLineCarouselInChunks_(bubbles, s.LINE_TOKEN, s.LINE_USER_ID, '今日の予定');
      console.log('LINE送信完了');
    }catch(e){
      console.error('LINE送信エラー: ', e);
    }
  }
  
  console.log('=== カレンダー通知完了 ===');
}

function notifyNotion_(s, mode, colorHex, alt){
  var items=fetchNotionTasks_({mode:mode, settings:s});
  if(!items.length) return;
  var bubbles=items.map(function(t){ return buildLineBubble_(alt, t.title, t.sub||'', t.note||'', t.url||'', colorHex); });
  if(s.ENABLE_LINE!=='false') sendLineCarouselInChunks_(bubbles, s.LINE_TOKEN, s.LINE_USER_ID, alt);
}

function fetchCalendarToday_(){
  var s=getSettings();
  var calendarId=s.CALENDAR_ID||'primary';
  console.log('使用するカレンダーID: '+calendarId);
  
  var calendar = calendarId==='primary' ? CalendarApp.getDefaultCalendar() : CalendarApp.getCalendarById(calendarId);
  if(!calendar){
    console.error('カレンダーIDが見つかりません: '+calendarId);
    return [];
  }
  console.log('カレンダー名: '+calendar.getName());
  
  var start=new Date(); start.setHours(0,0,0,0);
  var end=new Date(); end.setHours(23,59,59,999);
  console.log('検索範囲: '+start+' ~ '+end);
  
  var events=calendar.getEvents(start,end);
  console.log('取得したイベント数: '+events.length);
  
  var fmt=function(d1,d2,allday){
    if(allday) return '終日';
    var pad=function(n){return ('0'+n).slice(-2);};
    return d1.getHours()+':'+pad(d1.getMinutes())+'-'+d2.getHours()+':'+pad(d2.getMinutes());
  };
  
  var result = events.map(function(e){
    var eventData = {
      title:e.getTitle(),
      time:fmt(e.getStartTime(), e.getEndTime(), e.isAllDayEvent()),
      location:e.getLocation()||'',
      url:'' // カレンダーイベントのURLは空にする
    };
    console.log('イベント: '+eventData.title+' ('+eventData.time+')');
    return eventData;
  });
  
  return result;
}

function fetchNotionTasks_(opt){
  var s=opt.settings;
  var url='https://api.notion.com/v1/databases/'+s.NOTION_DB_ID+'/query';
  var propTitle=s.PROP_TITLE, propStatus=s.PROP_STATUS, propDate=s.PROP_DATE;
  var statusIncomplete=s.STATUS_INCOMPLETE, statusInbox=s.STATUS_INBOX;
  var today=formatDateJst_(new Date(),'YYYY-MM-DD');
  var filters=[];
  if(opt.mode==='today'){
    filters=[{property:propStatus, status:{equals:statusIncomplete}}, {property:propDate, date:{equals:today}}];
  }else{
    filters=[{property:propStatus, status:{equals:statusInbox}}, {property:propDate, date:{is_empty:true}}];
  }
  var body={filter:{and:filters}};
  var headers={'Authorization':'Bearer '+s.NOTION_TOKEN,'Notion-Version':'2022-06-28','Content-Type':'application/json'};
  var res=UrlFetchApp.fetch(url,{method:'post', headers:headers, payload:JSON.stringify(body), muteHttpExceptions:true});
  if(res.getResponseCode()>=300){ console.error('Notion error', res.getResponseCode(), res.getContentText()); return []; }
  var data=JSON.parse(res.getContentText());
  return (data.results||[]).map(function(p){
    var title=getNotionTitle_(p, propTitle);
    return {title:title, sub:(opt.mode==='today'?'今日':'未処理'), url:p.url||''};
  });
}

function getNotionTitle_(page, propTitle){
  try{
    var pt=page.properties[propTitle];
    if(!pt) return page.url||'(no title)';
    if(pt.type==='title') return (pt.title||[]).map(function(t){ return t.plain_text; }).join('');
    return page.url||'(no title)';
  }catch(e){
    return page.url||'(no title)';
  }
}

function buildLineBubble_(section, title, subtitle, foot, url, colorHex){
  var footer = {type:'box', layout:'vertical', contents:[]};
  // urlが空でない場合のみボタンを追加
  if(url && url!==''){
    footer.contents.push({type:'button', action:{type:'uri', label:'詳細を見る', uri:url}});
  }
  
  var bodyContents = [];
  // sectionが空でない場合のみ追加
  if(section && section!==''){
    bodyContents.push({type:'text', text:section, weight:'bold', size:'sm', color:'#666666'});
  }
  bodyContents.push({type:'text', text:title, wrap:true, weight:'bold', size:'md'});
  bodyContents.push({type:'text', text:subtitle, wrap:true, size:'sm', color:'#666666'});
  
  return {
    type:'bubble',
    size:'kilo',
    body:{
      type:'box', layout:'vertical', spacing:'sm', backgroundColor:colorHex+'1A',
      contents:bodyContents
    },
    footer:footer
  };
}

function sendLineCarouselInChunks_(bubbles, token, userId, alt){
  var endpoint='https://api.line.me/v2/bot/message/push';
  for(var i=0;i<bubbles.length;i+=10){
    var part=bubbles.slice(i,i+10);
    var payload={to:userId, messages:[{type:'flex', altText:alt||'通知', contents:{type:'carousel', contents:part}}]};
    var res=UrlFetchApp.fetch(endpoint, {method:'post', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token}, payload:JSON.stringify(payload), muteHttpExceptions:true});
    if(res.getResponseCode()>=300){ console.error('LINE error', res.getResponseCode(), res.getContentText()); }
  }
}

function postDiscordEmbedsInChunks_(embeds, webhook){
  var endpoint=webhook;
  for(var i=0;i<embeds.length;i+=10){
    var part=embeds.slice(i,i+10);
    var res=UrlFetchApp.fetch(endpoint, {method:'post', headers:{'Content-Type':'application/json'}, payload:JSON.stringify({content:'', embeds:part}), muteHttpExceptions:true});
    if(res.getResponseCode()>=300){ console.error('Discord error', res.getResponseCode(), res.getContentText()); }
  }
}

function formatDateJst_(d, fmt){
  var j=new Date(d.getTime());
  var pad=function(n){return ('0'+n).slice(-2);};
  var yyyy=j.getFullYear(); var mm=pad(j.getMonth()+1); var dd=pad(j.getDate());
  if(fmt==='YYYY-MM-DD') return yyyy+'-'+mm+'-'+dd;
  return yyyy+'-'+mm+'-'+dd;
}

function getUsageGuideHtml(){
  return ''+
  '<div style="font-family:sans-serif;padding:20px;line-height:1.7;color:#333">'+
  '<h1 style="color:#4285F4;border-bottom:3px solid #4285F4;padding-bottom:10px">📚 使い方ガイド</h1>'+
  
  '<h2 style="color:#34A853;margin-top:30px">🚀 はじめに</h2>'+
  '<p>このツールは、毎朝6時に<strong>Googleカレンダー</strong>と<strong>Notion</strong>から今日の予定・タスクを自動取得し、<strong>LINE</strong>と<strong>Discord</strong>へ通知します。</p>'+
  
  '<h2 style="color:#34A853;margin-top:30px">⚙️ 初期設定手順</h2>'+
  '<div style="background:#f8f9fa;border-left:4px solid #4285F4;padding:15px;margin:10px 0">'+
  '<h3 style="margin-top:0">ステップ 1: 必要な情報を準備</h3>'+
  '<ul style="margin:10px 0">'+
  '<li><strong>Notion Integration Secret</strong><br><small>→ <a href="https://www.notion.so/my-integrations" target="_blank">Notion Integration</a>で作成</small></li>'+
  '<li><strong>Notion Database ID</strong><br><small>→ データベースURLから32桁の英数字部分</small></li>'+
  '<li><strong>LINE Channel Access Token</strong><br><small>→ <a href="https://developers.line.biz/console/" target="_blank">LINE Developers</a>で取得</small></li>'+
  '<li><strong>LINE User ID</strong><br><small>→ LINEのボットに「ユーザーID」と送信すると返信</small></li>'+
  '<li><strong>Discord Webhook URL</strong><br><small>→ Discordサーバー設定からWebhook作成</small></li>'+
  '</ul>'+
  '</div>'+
  
  '<div style="background:#f8f9fa;border-left:4px solid #34A853;padding:15px;margin:10px 0">'+
  '<h3 style="margin-top:0">ステップ 2: 設定を入力</h3>'+
  '<ol style="margin:10px 0">'+
  '<li>メニュー「Notifier」→「<strong>設定を開く</strong>」をクリック</li>'+
  '<li>必要項目をすべて入力</li>'+
  '<li>Notionプロパティ名を確認（デフォルトでOKならそのまま）</li>'+
  '<li>「<strong>保存してトリガー更新</strong>」ボタンをクリック</li>'+
  '</ol>'+
  '</div>'+
  
  '<div style="background:#f8f9fa;border-left:4px solid #FBBC04;padding:15px;margin:10px 0">'+
  '<h3 style="margin-top:0">ステップ 3: テスト送信</h3>'+
  '<ol style="margin:10px 0">'+
  '<li>メニュー「Notifier」→「<strong>通知をテスト送信</strong>」をクリック</li>'+
  '<li>LINEとDiscordでメッセージが届くか確認</li>'+
  '<li>エラーが出た場合は設定を見直し</li>'+
  '</ol>'+
  '</div>'+
  
  '<h2 style="color:#34A853;margin-top:30px">📊 通知内容</h2>'+
  '<table style="width:100%;border-collapse:collapse;margin:10px 0">'+
  '<tr style="background:#4285F4;color:white">'+
  '<th style="padding:10px;text-align:left;border:1px solid #ddd">カテゴリ</th>'+
  '<th style="padding:10px;text-align:left;border:1px solid #ddd">内容</th>'+
  '<th style="padding:10px;text-align:center;border:1px solid #ddd">色</th>'+
  '</tr>'+
  '<tr>'+
  '<td style="padding:10px;border:1px solid #ddd">📅 今日の予定</td>'+
  '<td style="padding:10px;border:1px solid #ddd">Googleカレンダーの当日予定</td>'+
  '<td style="padding:10px;border:1px solid #ddd;text-align:center;background:#4285F4;color:white">青</td>'+
  '</tr>'+
  '<tr style="background:#f8f9fa">'+
  '<td style="padding:10px;border:1px solid #ddd">✅ 今日のタスク</td>'+
  '<td style="padding:10px;border:1px solid #ddd">Notion：未完了 & 日付=今日</td>'+
  '<td style="padding:10px;border:1px solid #ddd;text-align:center;background:#34A853;color:white">緑</td>'+
  '</tr>'+
  '<tr>'+
  '<td style="padding:10px;border:1px solid #ddd">📥 未処理タスク</td>'+
  '<td style="padding:10px;border:1px solid #ddd">Notion：未処理 & 日付なし</td>'+
  '<td style="padding:10px;border:1px solid #ddd;text-align:center;background:#FBBC04;color:white">黄</td>'+
  '</tr>'+
  '</table>'+
  
  '<h2 style="color:#34A853;margin-top:30px">⏰ 自動実行について</h2>'+
  '<p>設定保存時に、毎朝<strong>6時（JST）</strong>に自動実行するトリガーが作成されます。</p>'+
  '<ul>'+
  '<li>送信時刻は設定画面で変更可能</li>'+
  '<li>トリガーはメニュー「トリガー再作成」で再設定可能</li>'+
  '<li>Apps Scriptの実行ログで結果確認ができます</li>'+
  '</ul>'+
  
  '<h2 style="color:#34A853;margin-top:30px">🔧 トラブルシューティング</h2>'+
  '<div style="background:#fff3cd;border-left:4px solid #ffc107;padding:15px;margin:10px 0">'+
  '<h4 style="margin-top:0">❓ 通知が届かない</h4>'+
  '<ul style="margin:5px 0">'+
  '<li>設定ON/OFFを確認（「全体ON」がチェックされているか）</li>'+
  '<li>LINE Token、User IDが正しいか確認</li>'+
  '<li>Discord Webhook URLが有効か確認</li>'+
  '<li>Notion Integrationがデータベースに接続されているか確認</li>'+
  '</ul>'+
  '</div>'+
  
  '<div style="background:#fff3cd;border-left:4px solid #ffc107;padding:15px;margin:10px 0">'+
  '<h4 style="margin-top:0">❓ Notionデータが取得できない</h4>'+
  '<ul style="margin:5px 0">'+
  '<li>プロパティ名（タイトル/ステータス/日付）が正しいか確認</li>'+
  '<li>ステータス名（「未完了」「未処理」）が一致しているか確認</li>'+
  '<li>Notionデータベースのプロパティタイプが正しいか確認（ステータス=セレクト、日付=日付）</li>'+
  '</ul>'+
  '</div>'+
  
  '<div style="background:#fff3cd;border-left:4px solid #ffc107;padding:15px;margin:10px 0">'+
  '<h4 style="margin-top:0">❓ トリガーが動作しない</h4>'+
  '<ul style="margin:5px 0">'+
  '<li>メニュー「トリガー再作成」を実行</li>'+
  '<li>Apps Scriptのトリガー画面で確認（拡張機能→Apps Script→トリガー）</li>'+
  '<li>実行ログでエラーを確認</li>'+
  '</ul>'+
  '</div>'+
  
  '<h2 style="color:#34A853;margin-top:30px">💡 便利な機能</h2>'+
  '<ul>'+
  '<li><strong>個別ON/OFF</strong>：予定、今日タスク、未処理タスクを個別にオフ可能</li>'+
  '<li><strong>チャネル選択</strong>：LINEのみ、Discordのみの送信も可能</li>'+
  '<li><strong>時刻調整</strong>：送信時刻を自由に設定可能</li>'+
  '<li><strong>自動分割</strong>：11件以上のデータも自動で分割送信</li>'+
  '</ul>'+
  
  '<div style="background:#e8f5e9;border:1px solid #34A853;border-radius:8px;padding:20px;margin:30px 0;text-align:center">'+
  '<h3 style="color:#34A853;margin-top:0">✨ 使い方ガイドは以上です</h3>'+
  '<p style="margin:10px 0">質問やサポートが必要な場合は、<br>セミナー講師または開発者にお問い合わせください。</p>'+
  '<button onclick="google.script.run.showSettings();" style="background:#4285F4;color:white;border:none;padding:12px 24px;font-size:16px;border-radius:4px;cursor:pointer;margin-top:10px">設定画面を開く</button>'+
  '</div>'+
  
  '</div>';
}
