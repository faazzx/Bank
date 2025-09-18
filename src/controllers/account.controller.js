import Account from "../models/Account.js";

// Helper: generate random 12-digit account number
function generateAccountNumber() {
    return Math.floor(100000000000 + Math.random() * 900000000000).toString();
}

export async function createAccount(req, res) {
    try {
        console.log("step1");
        const { type } = req.body;
        const userid= req.user.id; 
        console.log("step2");

        // check whether the account can be made or not 
        if (!["savings", "current"].includes(type)) {
            return res.status(400).json({ message: "Invalid account type" });
        }
        console.log("step3");

        const acc = await Account.find({userId:userid});
        console.log("step4");
        
        const exist = acc.some(account => account.type === type);
        if(exist) return res.status(404).json({message:"this type of account already exist"});
       // const hascurrent = acc.some(account => account.type === "current");

        // if(user && type === acc.type) return res.status(404).json({message:"cant make account cause account with this id already exist or same type"});
        // account type validation
        

        // generate unique account number
        let accountNumber;
        let exists = true;
        while (exists) {
            accountNumber = generateAccountNumber();
            const existing = await Account.findOne({ accountNumber });
            if (!existing) exists = false;
        }

        // create account
        const newAccount = new Account({
            accountNo: accountNumber,
            userId: req.user.id, // 👈 comes from authMiddleware
            type,
            balance: 0,
        });

        await newAccount.save();

        res.status(201).json({
            message: "Account created successfully",
            account: newAccount,
        });
        
    } catch (error) {
        console.error("❌ Create account error:", error.message);
        res.status(500).json({ message: "Server error", error: error.message });
    }
}

export async function getAccounts(req, res){

try {
    console.log(req.user);
    const userid = req.user.id; 
    const acc = await Account.find({ userId:userid }).select("accountNo type ");
    if(!acc) return res.status(404).json({message:"you dont have any account "});
     return res.json(acc);
} catch (error) {
    console.log(error);
}


}

export async function getBalance(req, res){
    try {

        const userid = req.user.id;
        const acc = await Account.findOne({ userId:userid }).select("accountNo type balance");
        if (!acc) return res.status(404).json({ message: "you dont have any account " });
        return res.json(acc);
    } catch (error) {
        console.log(error);
    }
}

export async function transactionHistory(req, res){
    try {
        const {Accountnumber}= req.body;
        const userid=req.user.id;

        const acc = await Account.findOne({ accountNo : Accountnumber }).populate("history");

        if(!acc) return res.status(404).json({message :" account not found "});
        if (acc.userId != userid) return res.status(404).json({ message: " access denied" });


        return res.status(200).json(acc);
    } catch (error) {
        console.log("error in getting history");
    }
}