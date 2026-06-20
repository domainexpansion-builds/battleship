function createShip(length){
    return{
        length:length,
        hits : 0,
        orientation : 0, //0 for horizontal and 1 for vertical
        hit() {this.hits += 1},
        isSunk() {return this.hits >= length}
    };
}

const GameState = {
    player1Board: createBoard(),
    player2Board: createBoard(),
    currentPlayer : 1,
    phase: "placement", //placement or playing
    fleetToPlace : [5,4,3,2,1],
    currentShipIndex : 0,
    currentOrientation : 0
}

function createBoard(){
    const grid = [];

    for(let i =0;i<10;i++)
    {
        grid[i] = [];
        for(let j = 0;j<10;j++)
        {
            grid[i][j] = 0;
        }
    }

    return grid;
}

function placeShip(grid,ship, pos){
    const startX = pos.x;
    const startY = pos.y;

    if(ship.orientation === 0)
    {
        if(startX + ship.length > 10){
            console.log("out of bounds");
            return false;
        }

        for(let i = startX;i<startX+ship.length;i++)
        {
            if(grid[startY][i]){
                console.log("Ship already exists at this position");
                return false;
            }
        }


    }
    else{
        if (startY + ship.length > 10){
            console.log("Out of bounds!");
            return false;
        }

        for (let i = startY; i < startY + ship.length; i++) {
            if (grid[i][startX] !== 0){
                console.log("Ship already exists here");
                return false;
            }
        }
    }


    if(ship.orientation === 0)
    {
        for(let i = startX; i<startX +ship.length; i++)
        {
            grid[startY][i] = ship;
        }
    }
    else{
        for(let i = startY; i<startY +ship.length; i++)
        {
            grid[i][startX] = ship;
        }
    }

    console.log("Ship successfully placed");
    return true;
}



function attack(grid, attackPos){
    const x = attackPos.x;
    const y = attackPos.y;
    const posValue = grid[y][x];

    if(posValue==='H'|| posValue === 'M')
    {
        console.log("Already hit here");
        return "inavlid";
    }
    if(typeof(posValue) === "object" && posValue != null)
    {
        posValue.hit();
        grid[y][x] = "H";
        console.log("Hit a ship");
        return "hit";
    }

    grid[y][x] = "M"
    console.log("No ship there");
    return "miss";
}

function checkGameOver(grid){
    for(let i = 0;i<10;i++)
    {
        for(let j=0;j<10;j++)
        {
            if(typeof(grid[i][j]) === "object" && grid[i][j] != null)
            {
                return false;
            }
        }
    }

    console.log("Game Over");
    return true;
}

function renderTurn(){
    const container = document.querySelector('#main-container');
    container.innerHTML = '';

    const activePlayer = GameState.currentPlayer;
    const friendlyBoardData = activePlayer === 1? GameState.player1Board :  GameState.player2Board;
    const enemeyBoardData = activePlayer === 1? GameState.player2Board :  GameState.player1Board;

    const title = document.createElement('h2');
    title.innerText = `PLayer ${activePlayer}'s Turn`;
    container.appendChild(title);

    const boardsWrapper = document.createElement('div');
    boardsWrapper.style.display = 'flex';
    boardsWrapper.style.gap = '40px';

    const friendlyGrid = document.createElement('div');
    friendlyGrid.classList.add('board');

    const enemyGrid = document.createElement('div');
    enemyGrid.classList.add('board');

    for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
            const cell1 = document.createElement('div');
            cell1.classList.add('cell');
            const friendlyValue = friendlyBoardData[r][c];
            if(typeof friendlyValue === 'object' && friendlyValue !== 0) cell1.classList.add('ship');
            if(friendlyValue === 'H') cell1.classList.add('hit');
            if(friendlyValue === 'M') cell1.classList.add('miss');
            friendlyGrid.appendChild(cell1);

            const cell2 = document.createElement('div');
            cell2.classList.add('cell');
            cell2.dataset.row = r;
            cell2.dataset.col = c;
            enemyGrid.appendChild(cell2);
        }
    }


    boardsWrapper.appendChild(friendlyGrid);
    boardsWrapper.appendChild(enemyGrid);
    container.appendChild(boardsWrapper);

    enemyGrid.addEventListener('click', (e) => {
        if(!e.target.classList.contains('cell')) return;

        const r = parseInt(e.target.dataset.row);
        const c = parseInt(e.target.dataset.col);

        const result = attack(enemeyBoardData, {x:c, y:r});

        if(result !== "invalid"){
            if(checkGameOver(enemeyBoardData))
            {
                alert(`Game Over! Player ${activePlayer} wins`);
                return;
            }

            GameState.currentPlayer = activePlayer === 1 ? 2 : 1;
            renderTurn();
        }
    });

}

function renderPassDeviceScreen(){
    const container = document.querySelector('#main-container');
    container.innerHTML = '';

    const screenBlock = document.createElement('div');
    screenBlock.style.textAlign = 'center';
    screenBlock.style.marginTop = '100px';

    const instructions  = document.createElement('h1');
    instructions.innerText = `Pass the device to Player ${GameState.currentPlayer}`;

    const readyBtn = document.createElement('button');
    readyBtn.innerText = 'I am Ready';
    readyBtn.style.padding = '10px 20px';
    readyBtn.style.fontSize = '18px';

    readyBtn.addEventListener('click', () => {
        if(GameState.phase === "placement")
        {
            renderPlacementScreen();
        }else {
            renderTurn();
        }
    });

    screenBlock.appendChild(instructions);
    screenBlock.appendChild(readyBtn);
    container.appendChild(screenBlock);
}

function renderPlacementScreen()
{
    const container = document.querySelector('#main-container');
    container.innerHTML = '';

    const activePlayer = GameState.currentPlayer;
    const currentBoardData = activePlayer === 1 ? GameState.player1Board : GameState.player2Board;
    const currentShipLength = GameState.fleetToPlace[GameState.currentShipIndex];

    const header = document.createElement('h1');
    header.innerText = `Player ${activePlayer}: Place your fleet`;
    container.appendChild(header);

    const instructions = document.createElement('p');
    instructions.innerText = `Click on the gird to place your ship (Length: ${currentShipLength})`;
    container.appendChild(instructions);

    const rotateBtn = document.createElement('button');
    rotateBtn.innerText = `Orientation: ${GameState.currentOrientation === 0 ? 'Horizontal': 'Vertical'}`;
    rotateBtn.style.marginBottom = "20px";
    rotateBtn.addEventListener('click', () => {
        GameState.currentOrientation = GameState.currentOrientation === 0 ? 1 : 0;
        renderPlacementScreen();
    });
    container.appendChild(rotateBtn);

    const placementGrid = document.createElement('div');
    placementGrid.classList.add('board');

    for(let r =0;r<10;r++)
    {
        for(let c =0;c<10;c++)
        {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;

            if(typeof currentBoardData[r][c] === 'object' && currentBoardData[r][c] !== 0)
            {
                cell.classList.add('ship');
            }

            placementGrid.appendChild(cell);
        }
    }

    container.appendChild(placementGrid);


    placementGrid.addEventListener('click' , (e) =>{
        if(!e.target.classList.contains('cell')) return;

        const r = parseInt(e.target.dataset.row);
        const c = parseInt(e.target.dataset.col);

        const newShip = createShip(currentShipLength);
        newShip.orientation = GameState.currentOrientation;

        const success = placeShip(currentBoardData,newShip, {x:c,y:r});

        if(success)
        {
            GameState.currentShipIndex++;

            if(GameState.currentShipIndex >= GameState.fleetToPlace.length){
                GameState.currentShipIndex = 0;

                if(GameState.currentPlayer === 1)
                {
                    GameState.currentPlayer = 2;
                    renderPassDeviceScreen();
                }
                else{
                    GameState.currentPlayer = 1;
                    GameState.phase = "playing";
                    renderPassDeviceScreen();
                }
            }
            else{
                renderPlacementScreen();
            }
        }
    });
}

renderPassDeviceScreen();

//renderTurn();