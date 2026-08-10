import { Component, ReactNode, StrictMode } from "react";
import "./App.css";
import Button from '@mui/material/Button';
import zim from "zimjs";
import * as THREE from "three" 
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js"
import { Three } from "@zimjs/three"
class ZimFrame extends Component {
    frame = undefined;
    selectedCell = undefined;
    time = 0;
    createChessBoard = () => {
        const zim = window.zim;
        const stage = this.frame.stage;
        const boardSize = 8;
        const tileSize = 60;
        const offset = 25;
               const panel = new zim.TextureActive({
                width: 1024,
                height: 1024,
                color: purple,
                corner: 0,
            }).addTo(stage);
        this.DrawBoardContainer = () => {
            const boardContainer = new zim.Container().addTo(panel).center();


            const lightSquare = "#eeeed2";
            const darkSquare = "#769656";
            const highlghtColor = "rgba(255, 255, 0, 0.5)";

            // Create Grid
            for (let row = 0; row < boardSize; row++) {
                for (let col = 0; col < boardSize; col++) {
                    const isDark = (row + col) % 2 === 1;

                    const tile = new zim.Rectangle(tileSize, tileSize, isDark ? darkSquare : lightSquare)
                        .loc((col * tileSize) + offset, (row * tileSize) + offset)
                        .addTo(boardContainer);


                    tile.row = row;
                    tile.col = col;


                    tile.cursor = "pointer";


                    tile.on("mousedown", () => {
                        if (this.selectedCell && this.selectedCell !== tile) {
                            this.selectedCell.alpha = 1;
                            this.selectedCell.borderColor = null;
                        }


                        tile.borderColor = highlghtColor;
                        tile.borderWidth = 3;

                        this.selectedCell = tile;
                        stage.update();
                    });

                    // Hover effect
                    tile.on("mouseover", () => {
                        if (tile !== this.selectedCell) {
                            tile.alpha = 0.8;
                        }
                        stage.update();
                    });

                    tile.on("mouseout", () => {
                        if (tile !== this.selectedCell) {
                            tile.alpha = 1;
                        }
                        stage.update();
                    });
                }
            }


            const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
            const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

            files.forEach((f, i) => {
                new zim.Label(f, 20, "Arial", "#fff")
                    .loc(i * tileSize + tileSize / 2 + offset - 4, boardSize * tileSize + offset + 6)

                    .addTo(boardContainer);
            });


            ranks.forEach((r, i) => {
                new zim.Label(r, 20, "Arial", "#fff")
                    .loc(+ offset - 20, i * tileSize + tileSize / 2 + offset - 8)

                    .addTo(boardContainer);
            });

            stage.update();
        }
        this.DrawChessPices = () => {
          const container = new zim.Container().addTo(panel).center();

          const piceW = 128;
          const piceH = 128;

          const atlasCols = 6;
          const frames = [];
          for (let rows = 0; rows < 2; rows++) {
            for (let c = 0; c < atlasCols; c++) {
              frames.push({
                x: c * piceW,
                y: rows * piceH,
                w: piceW,
                h: piceH,
              });
            }
          }
          const atlasImage = this.frame.asset("Chess_Pieces_Sprite.svg.webp");
          const indexMap = {
            wk: 0, wq: 1, wb: 2, wn: 3, wr: 4,  wp: 5 ,
            bk: 6, bq: 7, bb: 8, bn: 9, br: 10, bp: 11,
          };
          const startPosition = [
            ["br", "bn", "bb", "bq", "bk", "bb", "bn", "br"],
            ["bp", "bp", "bp", "bp", "bp", "bp", "bp", "bp"],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            [null, null, null, null, null, null, null, null],
            ["wp", "wp", "wp", "wp", "wp", "wp", "wp", "wp"],
            ["wr", "wn", "wb", "wq", "wk", "wb", "wn", "wr"],
          ];

          startPosition.forEach((rankArr, row) => {
            rankArr.forEach((pieceKey, col) => {
              if (!pieceKey) return;

              const frameIndex = indexMap[pieceKey];

              const piece = new zim.Sprite(atlasImage, 6, 2)
                .sca(0.25)

                .loc(
                  col * tileSize + tileSize / 2,
                  row * tileSize + tileSize / 2,
                )
                //.center()
                .run({ frame: frameIndex })
                .addTo(container);
            });
          });
        };
        this.Draw3dRepr = () => {

            const geometry = new THREE.PlaneGeometry(400, 400, 128, 128);
                
            const poss = geometry.attributes.position;
            for (let i = 0; i < poss.count; i++) {
                const x = poss.getX(i);
                const y = poss.getY(i);

               
                poss.setZ(i, Math.sin(x * 0.05) * 20);
            }
            let time = 0;
            zim.Ticker.add(() => {
         
                time += 0.05; 
                
                const pos = geometry.attributes.position;
                
              
                for (let i = 0; i < pos.count; i++) {
                    const x = pos.getX(i);
             
                    pos.setZ(i, Math.sin(x * 0.05 + time) * 20); 
                }
                
         
                pos.needsUpdate = true;            
                geometry.computeVertexNormals();   
            });
            poss.needsUpdate = true;            
            geometry.computeVertexNormals();   
            geometry.computeBoundingSphere();  

            const wave = new THREE.Mesh(geometry, new THREE.MeshPhongMaterial({
                color: 0x4488ff,
                side: THREE.DoubleSide
            }));

            // 2. Set up Three via ZIM's wrapper
            const three = new Three({
                width: window.innerWidth,
                height: window.innerHeight,
                cameraPosition: new THREE.Vector3(0, 0, 500),
                textureActive: true, // REQUIRED for TextureActives interactivity
            });

            const renderer = three.renderer;
            const scene = three.scene;
            const camera = three.camera;
            const controls = new OrbitControls(camera, renderer.domElement);

            // 3. Register the TextureActive(s) with the manager
            const textureActives = new zim.TextureActives(
                [panel],
                THREE,
                three,
                renderer,
                scene,
                camera,
                controls,
            );

            // 4. Make the texture + mesh
            const cube = new THREE.Mesh(
                geometry,
                new THREE.MeshBasicMaterial({
                    map: new THREE.CanvasTexture(panel.canvas),
                }),
            );
            scene.add(cube);
            textureActives.addMesh(cube); // raycast mapping: pointer → texture coords

          
        };

        this.DrawBoardContainer();
        this.DrawChessPices();

        this.Draw3dRepr();
    };

    componentDidMount() {
        this.frame = new zim.Frame({
            scaling: "zim",
            width: 700,
            height: 700,
            color: light,
            assets: ["Chess_Pieces_Sprite.svg.webp"],
            ready: () => {

                this.createChessBoard();
            }
        });
    }







    componentWillUnmount() {
        this.frame?.dispose();
    }

    render() {
        return null;
    }
}

function App() {
    return (
        <>
            <div>
                {/* Move StrictMove from the root to here */}
                <StrictMode>       <Button>mui button</Button>
                    <div id='zim'></div>
                </StrictMode>
                {/* Include ZIM code outside StrictMode */}
                <ZimFrame />
         
            </div>
        </>
    )
}
export default App;