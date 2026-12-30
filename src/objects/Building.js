
import * as THREE from 'three';

export function createBuilding() {

    const building = new THREE.Group();


    // =================================
    // MATERIAL
    // =================================

    const floorMaterial = new THREE.MeshStandardMaterial({
        color: 0x9B7653,
        roughness: 0.85
    });

    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0xE8DCC8,
        roughness: 0.9
    });

    const woodMaterial = new THREE.MeshStandardMaterial({
        color: 0x654321,
        roughness: 0.8
    });


    // =================================
    // HELPER MEMBUAT BOX
    // =================================

    function createBox(width, height, depth, material, x, y, z) {

        const geometry = new THREE.BoxGeometry(
            width,
            height,
            depth
        );

        const mesh = new THREE.Mesh(
            geometry,
            material
        );

        mesh.position.set(x, y, z);

        mesh.castShadow = true;
        mesh.receiveShadow = true;

        building.add(mesh);

        return mesh;
    }


    // =================================
    // LANTAI PERTAMA
    // =================================

    createBox(
        12, 0.2, 8,
        floorMaterial,
        0, 0, 0
    );


    // =================================
    // LANTAI KEDUA
    // =================================

    createBox(
        12, 0.2, 8,
        floorMaterial,
        0, 3.6, 0
    );


    // =================================
    // DINDING BELAKANG LANTAI PERTAMA
    // =================================

    createBox(
        12, 3.4, 0.2,
        wallMaterial,
        0, 1.8, -3.9
    );


    // =================================
    // DINDING KIRI LANTAI PERTAMA
    // =================================

    createBox(
        0.2, 3.4, 8,
        wallMaterial,
        -5.9, 1.8, 0
    );


    // =================================
    // DINDING BELAKANG LANTAI KEDUA
    // =================================

    createBox(
        12, 3.4, 0.2,
        wallMaterial,
        0, 5.4, -3.9
    );


    // =================================
    // DINDING KIRI LANTAI KEDUA
    // =================================

    createBox(
        0.2, 3.4, 8,
        wallMaterial,
        -5.9, 5.4, 0
    );


    // =================================
    // TIANG PENYANGGA
    // =================================

    const pillarPositions = [
        [-5.8, 3.6],
        [5.8, 3.6],
        [-5.8, -3.6],
        [5.8, -3.6]
    ];

    pillarPositions.forEach(([x, z]) => {

        // Tiang lantai pertama
        createBox(
            0.25, 3.5, 0.25,
            woodMaterial,
            x, 1.85, z
        );

        // Tiang lantai kedua
        createBox(
            0.25, 3.5, 0.25,
            woodMaterial,
            x, 5.45, z
        );

    });


    // =================================
    // BALOK STRUKTUR DEPAN
    // =================================

    createBox(
        12, 0.25, 0.25,
        woodMaterial,
        0, 3.6, 3.85
    );


    // =================================
    // BALOK STRUKTUR SAMPING
    // =================================

    createBox(
        0.25, 0.25, 8,
        woodMaterial,
        5.85, 3.6, 0
    );


    return building;
}
