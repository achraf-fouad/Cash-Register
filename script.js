
        let price = 3.26;
        let cid = [
            ["PENNY", 1.01],
            ["NICKEL", 2.05], 
            ["DIME", 3.1],
            ["QUARTER", 4.25],
            ["ONE", 90],
            ["FIVE", 55],
            ["TEN", 20],
            ["TWENTY", 60],
            ["ONE HUNDRED", 100]
        ];

        // Currency values in cents to avoid floating point issues
        const currencyValues = {
            "PENNY": 1,
            "NICKEL": 5,
            "DIME": 10,
            "QUARTER": 25,
            "ONE": 100,
            "FIVE": 500,
            "TEN": 1000,
            "TWENTY": 2000,
            "ONE HUNDRED": 10000
        };

        // Get DOM elements
        const cashInput = document.getElementById("cash");
        const changeDue = document.getElementById("change-due");
        const purchaseBtn = document.getElementById("purchase-btn");
        const priceDisplay = document.getElementById("price-display");
        const drawerDisplay = document.getElementById("drawer-display");

        // Initialize display
        function initDisplay() {
            priceDisplay.textContent = price.toFixed(2);
            displayDrawer();
        }

        // Display cash drawer
        function displayDrawer() {
            drawerDisplay.innerHTML = cid.map(([currency, amount]) => 
                `<div class="drawer-item">${currency}: $${amount.toFixed(2)}</div>`
            ).join('');
        }

        // Main purchase function
        function handlePurchase() {
            const cash = parseFloat(cashInput.value);
            
            // Check if cash input is valid
            if (isNaN(cash) || cash < 0) {
                alert("Please enter a valid cash amount");
                return;
            }
            
            // Check if customer has enough money
            if (cash < price) {
                alert("Customer does not have enough money to purchase the item");
                return;
            }
            
            // Check if exact change
            if (cash === price) {
                changeDue.textContent = "No change due - customer paid with exact cash";
                return;
            }
            
            // Calculate change
            const changeDueAmount = Math.round((cash - price) * 100) / 100;
            const result = calculateChange(changeDueAmount);
            
            changeDue.textContent = result;
        }

        // Calculate change function
        function calculateChange(changeDueAmount) {
            let changeDueCents = Math.round(changeDueAmount * 100);
            let totalCashInDrawer = 0;
            let changeArray = [];
            
            // Calculate total cash in drawer
            for (let [currency, amount] of cid) {
                totalCashInDrawer += Math.round(amount * 100);
            }
            
            // Check if drawer has enough cash
            if (totalCashInDrawer < changeDueCents) {
                return "Status: INSUFFICIENT_FUNDS";
            }
            
            // Check if drawer equals change due (CLOSED status)
            if (totalCashInDrawer === changeDueCents) {
                let result = "Status: CLOSED";
                for (let i = cid.length - 1; i >= 0; i--) {
                    if (cid[i][1] > 0) {
                        result += ` ${cid[i][0]}: $${cid[i][1].toFixed(2)}`;
                    }
                }
                return result;
            }
            
            // Calculate change breakdown (OPEN status)
            for (let i = cid.length - 1; i >= 0; i--) {
                let currencyName = cid[i][0];
                let currencyValue = currencyValues[currencyName];
                let currencyAmountCents = Math.round(cid[i][1] * 100);
                let currencyCount = 0;
                
                // Use as much of this currency as possible
                while (changeDueCents >= currencyValue && currencyAmountCents >= currencyValue) {
                    changeDueCents -= currencyValue;
                    currencyAmountCents -= currencyValue;
                    currencyCount++;
                }
                
                // Add to change array if we used this currency
                if (currencyCount > 0) {
                    changeArray.push([currencyName, (currencyCount * currencyValue) / 100]);
                }
            }
            
            // Check if we can make exact change
            if (changeDueCents > 0) {
                return "Status: INSUFFICIENT_FUNDS";
            }
            
            // Format result for OPEN status
            let result = "Status: OPEN";
            for (let [currency, amount] of changeArray) {
                result += ` ${currency}: $${amount.toFixed(2)}`;
            }
            
            return result;
        }

        // Event listeners
        purchaseBtn.addEventListener("click", handlePurchase);
        
        cashInput.addEventListener("keypress", function(e) {
            if (e.key === "Enter") {
                handlePurchase();
            }
        });

        // Initialize the app
        initDisplay();