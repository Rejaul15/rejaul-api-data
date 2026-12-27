# REJAUL API Pro — Per-User Data Link

প্রত্যেক user-এর **আলাদা link + আলাদা password**। Link খুললে শুধু encrypted code, কোনো design না।

- তোমার link: `https://raw.githubusercontent.com/Rejaul15/rejaul-api-data/main/users/<তোমার-ID>.json`
- Admin approve করলে পাবে: ১) নিজের link ২) নিজের password
- Bot/AI connect: `client.js`-এর `getData(link, password)` (Node, package লাগবে না)
- অন্য user-এর password দিয়ে তোমার link খুলবে না (AES-256-GCM, test করা)
- Revoke: শুধু ওই user-এর file মুছলেই সে বন্ধ, বাকিরা চলবে

সৎ অবস্থা: live Quotex candle bridge এখনো connect হয়নি — fake candle দেওয়া হবে না।
