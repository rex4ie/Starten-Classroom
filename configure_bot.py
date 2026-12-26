from getpass import getpass
from pathlib import Path
import os,requests
folder=Path(__file__).resolve().parent/'private'
folder.mkdir(exist_ok=True)
token=getpass('Dedicated Telegram bot token (hidden): ').strip()
try:
    url='https://api.telegram.org/bot'+token+'/'
    if not requests.get(url+'getMe',timeout=10).json()['ok']:raise ValueError()
    if requests.get(url+'getWebhookInfo',timeout=10).json()['result']['url']:raise ValueError()
except Exception:
    raise SystemExit('Check connection and token. Use a dedicated bot without a webhook.')
p=folder/'bot.token'
with os.fdopen(os.open(p,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600),'w') as f:f.write(token)
(folder/'paired.json').unlink(missing_ok=True)
print('Reload the classroom and select Telegram in settings.')