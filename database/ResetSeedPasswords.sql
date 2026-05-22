-- Reset passwords for seed users (BCrypt, matches BCrypt.Net in the API).
-- Admin password:    Admin@123
-- Staff password:    Staff@123
-- Run in SSMS or: sqlcmd -S .\SQLEXPRESS -d ParkingManagementDB -E -i ResetSeedPasswords.sql

UPDATE Users
SET PasswordHash = N'$2a$11$GrA.KGqbq4D6DmKCOKXuL.GWicGZq//O1SDz0Q2pUn54EWEuoqH.O'
WHERE Username = N'admin';

UPDATE Users
SET PasswordHash = N'$2a$11$fVMdQRyinM.OfibXTwn/ouztZhuLh588qPKcuGwq0.KZ/0jS0dhd6'
WHERE Username = N'staff01';

SELECT Username, LEN(PasswordHash) AS HashLen FROM Users;
