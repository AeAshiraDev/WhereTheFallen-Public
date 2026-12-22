import {makePixelFlames,placedFlameAnchor,flameAnchorFromPose} from '../render/pixel-effects.js?v=1';
import {cityWearKind,cityWearTint,encodeCityWear,cityWearAverage,cityWearGLSL} from '../render/city-weathering.js?v=1';
import {makeSignRenderer} from '../render/sign-text-renderer.js?v=1';
import {SIGN_KEYS,cleanSignLines,makeSignText} from '../survival/sign-text.js?v=1';
import {STONECUTTER,cutterRecipes} from '../survival/stonecutter.js?v=1';
import {isPlank} from '../survival/wood-families.js?v=1';
import {MASONRY_ITEMS} from '../survival/masonry.js?v=1';
import {isBuildingFixture,buildingFixtureItem,buildingFixturePlacement,buildingFixtureInfo,isFence,isConnectedFixture,isFenceGate,isLadder,isToggleFixture,highFence,fixtureHitboxes,fenceMask,toggleFixture,ladderSupport,ladderContact,stepLadder,isSign,signSupport} from '../survival/building-fixtures.js?v=1';
import {DYE_NAMES,isGlassBuilding} from '../survival/dye-colors.js?v=1';
import {bindSkinGallery} from '../ui/skin-gallery-bridge.js?v=1';
import {mineSteps} from '../mobs/npc-mine.js?v=2';
import { bindWorldTopbar as wgBindWorldTopbar } from "../ui/world-topbar.js?v=topbar2";
import {createCreativePack} from '../ui/creative-pack.js?v=slots45';
import {buildingShape,buildingItem,buildingHitboxes,buildingPreviewEdges,buildingPreviewFaces,slabPlacement,stairPlacement,resolveStair,mergeSlab,mergePlacedSlab,placementHalf} from '../survival/building-shapes.js?v=4';
import {appendBlob,makeBlobShadows} from '../render/blob-shadows.js?v=2';
import {makeFall,advanceFall,fallPose,landing,planRest,timberPose,timberLocal,timberWorld,timberLineEnter,timberOverlap,releaseTimber} from '../world/tree-fall.js?v=5-woodaim1-seam1';
import {columnZone,snowZone,weatherAt,WEATHER_PRESETS,SEASONS,SEASON_DAYS} from '../world/weather-climate.js?v=weather1-zone2-mist1';
import {createWeatherView,weatherFogRange,weatherFogStrength,weatherSky} from '../render/weather-scene.js?v=snowhorizon1-windfog1-mist2';
import {makeWeatherPrecipitation} from '../render/weather-precipitation.js?v=impacts1';
import {makeWeatherSnowCover} from '../render/weather-snow-cover.js?v=snowhorizon1-softstep1';
import {foliageKind,encodeFoliageRed,foliageColorGLSL,foliageWindGLSL,snowSurfaceGLSL,stepSnowAmount} from '../render/seasonal-foliage.js?v=snowhorizon1-bakesky1';
import {HOOK_ITEM,HOOK_RANGE,makeTraversal,clearTraversal,findGripWall,leaveGrip,stepGrip,recoverGrip,attachHook,stepHook,wallGripPose} from '../player/wall-traversal.js?v=hook1';
import {portalRay,portalSegment,portalEditRay,portalDropMotion} from '../world/portal-interactions.js?v=pair1';
import {PORTAL_FRAME,makePortalIndex,portalSide,portalAcross,portalPoint,portalVector,portalColors,portalGeometry,validPortalRows} from '../world/portals.js?v=pair1';
import {activatePortal,portalTravel,portalWarmOrder,portalMouthNear,keepCameraBeforeMouth} from '../world/portal-game.js?v=pair1';
import {drawPortalTile} from '../art/portal-block-art.js?v=portal1';
import {choosePortalTestCodes,portalTestSites,portalTestPlan,canPlacePortalTest} from '../world/portal-test-stage.js?v=random1';
import {makePortalView} from '../render/portal-view.js?v=three-apertures1';
import {portalRuneColor,selectPortalViews} from '../render/portal-presentation.js?v=1';
import {portalAperture,portalCropProjection,transferPortalView} from '../render/portal-target.js?v=native1';
import {stairbackTreads} from '../mobs/anomaly-stairback.js?v=field3';
import {stairYaw,stairWorldBounds,stairFeetHit,stairCollides} from '../mobs/anomaly-treads.js?v=field3';
import {createAnomalyField,ANOMALY_FIELDS,ANOMALY_KEYS} from '../mobs/anomaly-field.js?v=wave3-release';
import {drawAstraBlock} from '../art/astra-block-art.js?v=astra-tiles2';
import {bindRoomRoster} from '../multiplayer/room-roster.js?v=5';
import {RIG_SELECTOR,rigWithinSave,selectionPlan,selectionBox,wireBoxes,selectionEdges,selectionSurface,airshipPreset,packSelection,unpackSelection} from '../world/vehicle-selection.js?v=reviewstripe1';
import {CRACK_GRID,miningCrackRows,showsMiningCracks} from '../render/mining-cracks.js?v=1';
import {glassContactFace,GLASS_FULL} from '../render/glass-contact.js?v=1';
import {CONNECTED_GLASS_TILES,isConnectedGlassTile,connectedGlassTile,paintConnectedGlass} from '../render/connected-glass.js?v=1';
import {makeUnderwaterDistortion} from '../render/underwater-distortion.js?v=1';
import {makeSwimMotes,makeSwimMoteRenderer} from '../render/swim-motes.js?v=cabin1';
import {cpmTravelDirection} from '../cpm/cpm-condition-motion.js?v=1';
import {BLOCK_THUMBNAIL_SIZE,paintBlockThumbnail} from '../art/block-thumbnail.js?v=glass2';
import {plantTexels,plantTextureName,paintNativePlant,paintCubeStock} from '../art/pixel-appearance.js?v=1';
import {BLOCK_BY_ID,BLOCK_TEXTURE_NAMES,artSapling,RIG_CORE_TILES,drawRigCoreTile} from '../art/block-catalog.js?v=building1-glass-solo2';
import {LANTERN_LIGHT_TILES,lanternFaceUV} from '../survival/lantern-art.js?v=1';
import {makeDeathLootBeam} from '../render/death-loot-beam.js?v=lootescape1';
import {createRemoteAvatars,projectName} from '../multiplayer/remote-avatars.js?v=shield-grip1-contact1';
import {avatarRenderY} from '../player/avatar-render-offset.js?v=1';
import {nearbyActorLights,NO_ACTOR_LIGHTS} from '../render/actor-point-light.js?v=shade4-gl2a';
import {bindRoomLobby} from '../multiplayer/lobby-ui.js?v=station-display1';
import {ROOM_EDIT_LIMIT,ROOM_UPLOAD_LIMIT,sharedUpload} from '../multiplayer/room.js?v=station-display1';
import {createRoomStationPanel,createChestViewerLock,exchangeStation,stationState} from '../multiplayer/survival-stations.js?v=chest-stack1';
import {createCoreAccess} from '../multiplayer/core-access.js?v=selector1';
import {bindFurnaceMenu} from '../ui/furnace-menu.js?v=inventory-mini1-slots45';
import {throwCharge,throwVelocity,throwSwingPose} from '../survival/item-throw.js?v=2';
import {BUILD_LINE_LIMIT,BUILD_DRAG_VOLUME_LIMIT,CREATIVE_BUILD_LINE_LIMIT,CREATIVE_BUILD_DRAG_VOLUME_LIMIT,CREATIVE_BUILD_DRAG_REACH,planBuildDrag} from '../world/build-line.js?v=drag3d2';
import {bindStorageSearch} from '../ui/storage-search.js?v=2';
import {bindChestMenu} from '../ui/chest-menu.js?v=itemreview1-slots45-hints1-gear1';
import {makeVehicleLeakRenderer} from '../render/vehicle-leaks.js?v=1';
import {HATCH,hatchInfo,placeHatch,MARINE_HATCH_BOUNDS} from '../survival/deck-hatch.js?v=sealed1';
import {stationItem,stationInfo,orientedStation,isChest,chestPlacement,chestMembers,chestJoinMask,chestArtMask,chestJoinFace,CABINET_TILES,drawCabinetTile,themeCabinetTile} from '../survival/placed-stations.js?v=cabinet-lock4';
import { BED_ITEM, isBed, bedPart, inventoryBlock as furnitureInventoryBlock, bedPlacement, bedPair, bedItemMesh, furnitureMesh, rotateXZ, worldFurnitureBounds, worldChestHitboxes, rayBounds } from '../survival/furniture.js?v=building1-lock4';
import {createAutomaticDoors,createHelperDoorClosers} from '../survival/automatic-doors.js?v=3';
import {isDoorItem,isWindowItem,isFullGlass,glassPlacement,doorFaceTile,doorPart,FIXTURE_TILES,drawFixtureTile,ECHO_LANTERN,isDoor,doorIsOpen,doorPlacement,doorLink,toggleDoor,windowFacing,isLightEmitter,emitterLevel,fixtureItem,fixtureItemMesh,cityLampTarget,CITY_CROWN_LIT} from '../survival/architecture.js?v=glass-solo2';
import { drawBlockArt, drawBlockGlow, blockArtNames, blockGlowNames } from '../art/block-art.js?v=woodland1';
import {WORLD_LIST_KEY,readSlots,newSlot,removeSlot,slotKey} from '../world/world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {worldCardKeys,saveWorldCard,makeWorldCardImage} from '../world/world-card.js?v=2';
import { makeNightMobs, MOB_HEIGHT, NIGHT_MOB_NAME, NIGHT_MOB_HP, DAY_MOB_NAME, DAY_MOB_HP } from '../mobs/night-mobs.js?v=bramble1-gear1-skyposes1-mobground1-mobpath2-daystrike1';
import { createMobNavigation } from '../mobs/mob-navigation.js?v=player-npc1';
import { createPlayerNpcNavigation,NPC_NAV_SPEC } from '../mobs/npc-traversal.js?v=clearstock1-escape1-groundwork1-anglelock1-flow1-stackroute1-navprobe1';
import { createNpcFetch } from '../mobs/npc-fetch.js?v=npc-fetch1';
import { bagAdd,acceptsStock,npcColony,createNpcColony,npcCargoFilter,validStockPriority,stockPriorityRank,exactStockId,listStockIds,validStockFilter,validOreTarget,validWoodTarget,validWorkRadius,inWorkArea,validDeliveryGoal,validGatherList,npcGatherProducts,npcCanGatherBlock,npcCraftProducts,validCraftProduct,npcWorkDetail,npcRecipePreview,npcBatchSize,npcCraftGoal,isNpcStationProduct } from '../mobs/npc-colony.js?v=batchscope1-logging5-survey3-supply1-near1-groundwork1-treeclear1-settle2-workpose1-stonecraft1-unblock2-stoneboot2-anglelock1-woodfaces2-loosetimber1-workerloot1-nearscan2-haul24-flow1-woodaim1-pileprogress1-stackroute1-pileid2-angleprobe1';
import { createNpcWork } from '../mobs/npc-work.js?v=2-treeclear1-settle2-settle2-workpose1-stonecraft1-unblock2-stoneboot2';
import { createNpcMenu } from '../ui/npc-menu.js?v=batchscope4-survey3-supply1-npcbag2';
import {companionName,parseCompanionName} from '../mobs/npc-name.js?v=1';
import {companionGoPoint,companionGoStart,companionGoStep,companionGoStop} from '../mobs/npc-go.js?v=1';
import {companionMark,companionBearing,companionMapStatus} from '../mobs/npc-tracker.js?v=behavior1';
import {createCompanionWatch,nightDanger,anomalyDanger,warningDirection} from '../mobs/npc-watch.js?v=1';
import {NPC_LAMP_ITEM,validNpcLamp,companionLampAllowed,companionLampDecision,chooseCompanionLamp} from '../mobs/npc-lamp.js?v=1';
import {NPC_SAVE_KEYS,validNpcRoster,packNpcRoster,saveNpcLook,loadNpcLook,clearNpcLook,clearNpcLookScope} from '../mobs/npc-save.js?v=batchscope3';
import { createNpcPortalFollow } from '../mobs/npc-portal-follow.js?v=npc-portal1';
import { createCompanionFollow } from '../mobs/npc-companion.js?v=colony1';
import {ACTION_WALK,ACTION_RUN,approachAngle,actionVelocity,createDodge,createActionOrbitFacing,lockTarget} from '../player/action-movement.js?v=action3';
import { planStepRamp, advanceStepRamp } from '../player/player-step-ramp.js?v=furniture65';
import {RUN_SPEED,MANTLE_HOLD,createRunMomentum,planMantle,advanceMantle,sweepRunXZ,sampleMantlePose} from '../player/sprint-mantle.js?v=ridermomentum1';
import {createLandingTiming} from '../player/landing-timing.js?v=2';
import { createDamageCue } from '../ui/damage-cue.js?v=2';
import { createDamageCamera,damageView } from '../player/damage-camera.js?v=3';
import {createLocomotionCamera} from '../player/locomotion-camera.js?v=fovonly1';
import { createWorldDrops, MAX_WORLD_DROPS, MANUAL_DROP_DELAY, CLICK_PICKUP_RADIUS, dropVisible, sampleMergeFlight } from '../survival/world-drops.js?v=lootescape1-portal2-merge4-water1-courier2-mergefx1-visibleflight1-autosapling1-workerloot1';
import {stackLimit,validItemStack} from '../survival/item-stack.js?v=repair1';
import { armorItem, ARMOR, GUARD_STEPS, protectedHit } from '../survival/survival-armor.js?v=1';
import {makeCraftLinksDraw} from '../render/crafting-links.js?v=inbound5';
import {makeCavePhenomena} from '../render/cave-phenomena.js?v=ritual1';
import {buildCaveShadeRoute,sampleCaveBlackout,caveBlackoutAt,caveBlackoutShader,nearCaveBlackout,setRenderCaveBlackout,bindRenderCaveBlackout} from '../render/cave-blackout.js?v=8';
import {CAVE_HALL_CELL} from '../world/cave-halls.js?v=threefold1';
import {WARD,CACHE,VAULT_BLOCKS,VAULT_AFTERGLOW,MOSAIC,vaultPlan,vaultAt,vaultStage,useArchiveVault,drawVaultTile} from '../world/archive-vault.js?v=1';
import {ARCHIVE,ARCHIVE_NAME,archiveAt,archiveRecording,drawArchive} from '../world/echo-archive.js?v=1';
import {ARRAY_BLOCKS,ARRAY_GLOW,ARRAY_CORE,ARRAY_CHARGED,ARRAY_REWARD,RELAY_LABELS,arrayAt,makeResonance,drawArrayTile} from '../world/resonance-array.js?v=1';
import {RITUAL_ALTAR,RITUAL_CACHE,RITUAL_BLOCKS,ritualAt,ritualOpen,ritualAction,drawRitualTile} from '../world/shadow-ritual.js?v=1';
import {packCaveLight,makeCaveFaceLightSampler} from '../world/cave-light-colors.js?v=facebatch1';
import {RIG_TIRE_MESH,octagonTireMesh} from '../render/rig-tire.js?v=oct1';
import {fractureSurfaceShader} from '../render/fracture-draw.js?v=5';
import {makeSkyWhaleDraw,makeSkyWhaleFlight,skyWhaleBasis} from '../render/sky-whale.js?v=farfog1';
import {farActorSight,makeFarHullRenderer,SKY_ACTOR_RANGE,SKY_ACTOR_MOBILE_RANGE} from '../render/far-actors.js?v=1';
import {makeVoidSwimmerDraw} from '../render/void-swimmer.js?v=2';
import {cameraClipsVoxel,stepVoidSwimmer} from '../mobs/void-swimmer.js?v=2';
import {FRACTURE_ORE,FRACTURE_DROP,FRACTURE_FACE_BIT} from '../world/fracture.js?v=4';
import {createWatcher,makeWatcherDraw} from '../mobs/wall-watcher.js?v=3';
import {LIMINAL_LIGHTS,liminalLight,drawWitchglass} from '../world/liminal-sites.js?v=medieval-sites1';
import { makeStillwatchRenderer } from '../mobs/gloam-render.js?v=bramble1';
import {drawItemArt} from '../art/item-art.js?v=astra-items1';
import { createWildlife, WILD_SPECIES, WILD_RADIUS, WILD_PER_PLAYER } from '../mobs/wildlife.js?v=chunkwarm2-skyposes1-mobground1-mobpath2';
import {validMobHeight,MOB_SAVE_KEYS,validMobSave} from '../mobs/mob-save.js?v=overworld1024-skyposes1';
import {makeMobChunkSession,exportMobWorlds,replaceMobWorlds} from '../mobs/mob-chunks.js?v=worldeditor1-skyposes1';
import {bindWorldEditor,worldExportBlob,worldBackupFilename,downloadWorldExport} from '../ui/world-editor.js?v=exportdelete1';
import {bindHoldConfirm} from '../ui/hold-confirm.js?v=1';
import { makeWildlifeRenderer } from '../mobs/wildlife-render.js?v=mobfog1';
import { readMobModel,watchMobModel } from '../mobs/mob-model-store.js?v=studiocatalog1';
import { makeMobModelRenderer } from '../mobs/mob-model-render.js?v=mobglow1';
import {MOB_ART,MOB_KEYS,defaultMobSource,readMobArtManifest,publishedMobSource} from '../mobs/mob-rig.js?v=studiocatalog1';
import { makeTerrainVista, vistaChunks } from '../render/terrain-lod.js?v=overworld1024-flat200-mountainranges2-frontier1-clouddepth2-groundmatch1-portalclip1-snowhorizon1-zone2-index1-swell1-lodfast1-workload1';
import { advanceChunkFade,chunkFadeShader } from '../render/chunk-fade.js?v=1';
import { vistaSurface, vistaTree, naturalMobSpawnY } from '../world/terrain-profile.js?v=overworld1024-flat200-mobground1-frontier1-zone2';
import { blockLight, localBlockLight, sampleFaceLight, shapeCornerAO, faceLightPlan, makeFaceLightSampler } from '../render/block-light.js?v=shapeao1-facecache1-localflood1';
import { buildSkylight } from '../render/sky-light.js?v=1-bakesky1-paged1-densecols1';
import {cpmVoxelBlockLight,cpmLightChannels} from '../render/cpm-light-meter.js?v=1';
import { terrainVariantNames, terrainVariantBase, isTerrainVariant, terrainFaceTile, makeTerrainFacePicker, paintTerrainVariant } from '../render/terrain-tiles.js?v=facepick1';
import { STAGES as CROPS, plantRay, makeFarm, cropHarvest, connectedFarm, fieldSurvey, FARM_AUTOMATION_RADIUS } from '../survival/survival-farm.js?v=mastery3-java1';
import { makeFurnaces } from '../survival/survival-furnace.js?v=inventory-mini2-slots45';
import { DAY_LENGTH, dayLabel, daylightAt, solarAt, reconcileSkySeconds, nightAt, skyClockToLegacy, makeDayClock, CREATIVE_CLOCK_KEY, validClockMinute, daySecondForMinute } from '../survival/survival-day.js?v=halfdays1';
import {createTitleEcho} from '../ui/title-echo.js?v=9';
import {buildMedievalSite} from '../world/medieval-sites.js';
import {createGameChat,runGameCommand} from '../ui/game-chat.js?v=weather1-zone2-recall1';
import {MAX_VEHICLE_BLOCKS,RIG_BASE,RIG_HELM,RIG_WHEEL,RIG_ROTOR,RIG_PROPELLER,RIG_AIR,AIR_VENT_VARIANTS,airVentOutlet,orientedAirVent,vehicleCore,rigPart,rigFacing,isRigPart,orientRigPart,validRigSave,validRigRider,MAX_SUB_PITCH,wheelConfig,configuredWheel,wheelTravel,MAX_WHEEL_TRAVEL,supportSpan} from '../world/vehicle-layout.js?v=overworld1024';
import {makeVehiclePreview} from '../ui/vehicle-preview.js?v=1';
import {makeRigSelectionHighlight} from '../render/rig-selection-highlight.js?v=glint1';
import {cargoKey,vehicleCellType,containsCell,vehicleOrigin,vehicleBox,boxOverlap,vehicleCollides,vehicleCellOverlaps,vehicleLocal,vehicleDeckHeight,dockVehicleCell,vehicleCameraClearance,planVehicleHatchClimb,vehicleHatchPoint,planVehicleHatchTransfer,rayMarineHatch,rayVehicle,drawVehicle,driveVehicle,driveAirship,heldVehicleYawRate,brakeVehicle,createVehicle,insertVehicleCell,refreshVehicle,vehicleLightOrigin,vehicleWaterOverride,beginVehicleBreach,stepVehicleLeaks,wetVehiclePropellers,wheelHub,roadRideLift} from '../world/assembled-vehicle.js?v=rideheight1-glass-solo2';
import {makeCoreMark,validCorePoint,validCoreMarkPrefs,coreMarkKey} from '../world/core-marks.js?v=overworld1024';
import {validRecovery,mergeRecovery,noteRepairCell,repairPlan} from '../world/vehicle-repair.js?v=1';
import {VEHICLE_HOME,isVehicleHome,validVehicleHome,planVehicleWarp,cardinalQuarter,cardinalYaw,headingDelta,vehicleHomeYaw,warpDriveWeight,arrivalAttitude} from '../world/vehicle-warp.js?v=overworld1024';
import {HALF_X,HALF_Z,DECK_DEPTH,BUILD_HEIGHT,platformCollision,onPlatform,makePlatform,stepPlatform,drawPlatform,
  platformKey,platformBuildCell,platformAdd,platformRemove,platformBox,platformBoxCollision,platformRay} from '../world/moving-platform.js?v=chestlid1';
import {makeWaypointRoute} from '../player/waypoint-route.js?v=overworld1024';
import {routeRibbon,nearestGuideSurface,surfaceSpot} from '../player/route-ribbon.js?v=4';
import {paintRouteCompass} from '../ui/route-compass.js?v=5';
import {FORESTRY_KEY,FORESTRY_SAPLINGS,createForestry,canPlantSapling,saplingForLog,saplingForLeaf,foliageLoot,fallenSaplingSite} from '../world/forestry.js?v=mastery3-crown1-autosapling1-java1';
import {createOreSense,oreWireVertices} from '../render/ore-sense.js?v=1';
import {roomMasteryLimit} from '../multiplayer/room-mastery.js?v=1';
import {SKILL_KEY,SKILL_LANES,makeSkills,craftSkillPlan,nearbyOre,skillCraftXP,skillActivityXP,sprintDamageFactor} from '../survival/skill-progress.js?v=driver1-paceguard1';
import {driverDeckPerks,driverHandling,driveExperience} from '../survival/driver-skills.js?v=driver1';
import {makeSkillMeters} from '../ui/skill-meters.js?v=driver1';
import {makeSkillPanel} from '../ui/skill-panel.js?v=roomskills1';
import {makeWorldMap} from '../ui/world-map.js?v=overworld1024-flat200-mountainranges2-whale4-frontier1-npc-track1-recall1-status1-labels1-tap1-orders1-path1-behavior1-marksfit1';
import {pinCenter,showWorldPing} from '../ui/waypoint-ping.js?v=livecore1';
import {EXPEDITION_KEY,makeExpedition} from '../world/expedition.js?v=overworld1024';
import { makeSurvivalSky } from '../render/survival-sky.js?v=weather1-mist1-gl2a';
import { createVistaVisibility } from '../render/vista-visibility.js?v=1';
import {cloudOffset,cloudShader,makeCloudField} from '../render/shader-clouds.js?v=blocklod1';
import {UNDERWATER_FOG,marineFog,underwaterFogShader} from '../render/underwater-fog.js?v=depth3';
import {waterNormalShader,waterSurfaceShader} from '../render/water-normal.js?v=wateroverhead1-swell1-extinction2';
import {makeWaterReflection,mirroredView} from '../render/water-reflection.js?v=1';
import {makeShoreSampler} from '../render/water-shore.js?v=depth4';
import { BACKUP_LIMIT, makeBackup, validateBackup, restoreBackup, ensureHeightSchema, WORLD_SAVE_FIELDS } from '../world/world-backup.js?v=portal1-overworld1024-flat200-mountainranges2-skyposes1-frontier1-weather1-lava-save1-npc-name1-slots45-discovery1-growjava1';
import {GEAR_NAMES,launcher,meleeGear,meleeStats,chargeTime,rangedAmmo,shotSpec,facesSource,makeProjectiles,MELEE_GUARD_MS,meleeGuardWeapon,meleeGuardHit,rayProjectileBody} from '../survival/combat-gear.js?v=arrows1-guard2';
import {REPAIR_BENCH,isRepairBench,repairBenchPair,repairBenchPlacement,gearWornOut,drawRepairBenchTile} from '../survival/tool-repair.js?v=1';
import { toolLife, swordPower, miningRule, createMiningProgress } from '../survival/survival-mining.js?v=building1';
import { MAX_HEALTH, MAX_FOOD, createVitals } from '../survival/survival-vitals.js?v=food-preview1-paceguard1';
import {createShadeExposure} from '../survival/shade-exposure.js?v=5';
import {createPaperDollVisibility,paperDollViewport,paperDollProjection} from '../ui/paper-doll.js?v=1';
import { createGameOptions,effectiveDetailedChunks } from '../ui/game-options.js?v=bramble1-shiftbind3-walkcam2-pausemenu2-footsteps1-optionsaudit1-wheel1-action1-doll1-fovonly1-actiondefault1-clouddefault1-bakesky1-contact1-perf1080p1-icons1-auto1-videogroups1-more1-tools1';
import { createSurvivalInventory } from '../ui/survival-inventory.js?v=colony1-chestonly1-deliveryquota1-slots45-avatar1-ready2-discovery1-hints1-gear1-flight1-supply1';
import { bindModelLibrary, fetchLibraryModel } from '../cpm/model-library.js?v=cpmpicker1';
import { loadCpmRenderer, loadVanillaHand } from '../cpm/cpm-renderer.js?v=avatar-sun1-crosspose3-straightlimb1-physical1-gl2a-pcf1';
import { openVanillaModel, vanillaRigTemplate } from '../player/vanilla-model.js?v=straightlimb1';
import { readBrowserCpmProject } from '../cpm/cpm-project-reader.js?v=glide1';
import { turnAvatar, turnFirstPersonAvatar, easing, POSE_BLEND_MS, hasSprintInput, createMovementPose } from '../cpm/pose-blend.js?v=orbitNeck4';
import {usesCtrl} from '../ui/key-bindings.js?v=wheel1';
import {createFlightToggle,stepCreativeFlight} from '../player/creative-flight.js?v=unbounded1';
import {createCpmLocomotion} from '../cpm/cpm-locomotion.js?v=cpminwater1';
import {CPM_POSE_MOTIONS,cpmTiltTarget,stepCpmTilt,cpmRelativePitch} from '../cpm/cpm-body-angles.js?v=2';
import {supportPose,supportPointVelocity,applyPlayerImpulse,resetPlayerImpulse,absorbPlayerImpulse,groundImpulseFriction} from '../player/motion-impulse.js?v=1';
import { beginJump, stepVertical, PLAYER_RADIUS, PLAYER_HEIGHT, SNEAK_HEIGHT, EYE_HEIGHT, SNEAK_EYE, isSneaking, clipSneakEdge, beginGlide, stepGlide } from '../player/jump-physics.js?v=step32';
import { makeGrassGrowth } from '../world/grass-growth.js?v=overworld1024';
import {createChunkPrime} from '../world/chunk-prime.js?v=overworld1024-flat200-mountainranges2-frontier1-idle1';
import { makeWorld, terrainHeight, biomeAt, CHUNK_SIZE, chunkCoord, waterHeight, forReadyTerrainRange,liminalPlanner,CRAFTING_CHEST_RADIUS,craftDistance2,inCraftRange } from '../world/chunk-world.js?v=overworld1024-flat200-medieval-sites1-art2-frontier1-bakesky1-craft-range2-lava2-fluid-wash1-natural-lava3-fall2-save1-solidcull1-chunkscan1-npcrepair1-npcstations1';
import {terrainFaceOccluded,keepTrunkLeafInterface} from '../world/terrain-face-occlusion.js?v=trunkleaves1';
import {MARINE_BIOMES} from '../world/continents.js?v=mountainranges2-frontier1';
import { WORLD_BIOMES } from '../world/overworld-biomes.js?v=1-frontier1';
import { BIOME_DECOR, isReplaceableCover, drawBiomeDecor, pebbleParts, rotatePebbleXZ, pebbleFaceUV, pebbleItemMesh, PEBBLE_SURFACES } from '../world/biome-decor.js?v=cover1';
import {plantForm} from '../world/ground-cover.js?v=1-frontier1';
import { BIOME_MATERIAL_NAMES, drawBiomeMaterialTile } from '../world/biome-materials.js?v=woodland1';
import { protectOldChunks, overworldProfile } from '../world/overworld-select.js?v=overworld1024-flat200-mountainranges2-frontier1';
import { oceanStrength, swimSwell, updateOceanStrength, waterContact, stepSwim, swimInput, crossesWater } from '../player/swim-physics.js?v=8';
import {lavaSurfaceShader} from '../render/lava-surface.js?v=7';
import {lavaCornerHeight} from '../render/lava-corners.js?v=1';
import {lavaWadeDepth,lavaWadePace,applyLavaDrag} from '../player/lava-wade.js?v=1';
import {CITY_TERRAIN,CITY_GROUND,nextCityTitleSite,inCity} from '../world/abandoned-city.js?v=1';
import { FRONTIER_TERRAIN, HEIGHT_FIELDS, WORLD_FLOOR, WORLD_CEILING, inBuildRange, highlandsKey } from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import { HIGHLAND_TEXTURE_NAMES, drawHighlandTile } from '../world/highlands-blocks.js?v=sand2';
import { createTouchControls,touchVerticalFov } from '../ui/touch-controls.js?v=throw1-pocket1-gear1-action1-npc1';
import { loadNativeWorldModel, prewarmNativeWorld } from '../cpm/cpm-native-world.js?v=avatar-sun1-physical1-gl2a-look2';
import { readSavedAvatar, rememberLibraryAvatar, rememberLocalAvatar, rememberSkinAvatar, rememberVanillaAvatar, forgetAvatar } from '../cpm/avatar-preference.js?v=vanillabb1';
import { DEFAULT_SKIN, SKIN_PRESETS, skinLabel, skinIsSlim, skinReference, normalizeSkin, fetchSkin, findMinecraftSkin, drawSkinPreview } from '../player/player-skins.js?v=collection3';
import { prepareCpmFile, createModelParking } from '../cpm/cpm-model-cache.js?v=4';

import { makeSunShadow, shadowUniforms, shadowShaderPrefix, shadowExtent, shadowFocus ,enableNativeShadowMaps} from '../render/sun-shadow.js?v=hullface2-physical1-gl2a-casterreuse1';

import {cameraClearance,cameraNearPlane,clampLookPitch,cameraLookAt} from '../player/camera-clearance.js?v=rig2-poles';
import {helmOrbit,helmZoomLimits,stepHelmZoom} from '../player/helm-camera.js?v=1';
import {displayIds,displayKey,isStationDisplay,STATION_VIEW_DISTANCE,STATION_VIEW_LIMIT,stationDisplayMesh} from '../render/station-display.js?v=mini-blocks1';
import { splitChestBoxes, chestLidFraction, retargetChestLid, addChestLid, chestLidMatrix } from '../render/chest-lid.js?v=chest-row2';
import { doorMotionKey, startDoorSwing, doorFraction, doorHinge, addSwungDoor, withoutDoorBands } from '../render/door-swing.js?v=1';
import {vehicleWarpSweep,vehicleWarpGate,drawVehicleWarpPlane} from '../render/warp-effect.js?v=warpdual1';
import { makeHeldRenderer, makeEquip, vanillaStrike, swordSweepPose, firstHeldRig, thirdHeldPose, dropPose, arrowPose, RIG_PLACED_TORCH, EAT_DURATION, eatBite } from '../player/held-block.js?v=shield-grip1-physical1';
import {ART_SHEET,artRegion,artVertices,artFaceRect,canSwitchBlockDisplay,prepareArtModel,readTilePng,readCubePng,cubeFaceTile,CUBE_FACES,blockAppearance,readArt,readProjectArt,projectAssetURL,watchArt} from '../art/asset-overrides.js?v=allshape1-forge3';

import { waterlineForSplash } from '../render/water-splash.js?v=1';
import { makeFoley, makeFragments, makeFragmentRenderer } from '../render/world-feedback.js?v=anomaly4-wake1';
import {makeFrameGraph} from '../ui/frame-graph.js?v=wallcull1-framecolors2';
import {makeGpuTimer} from '../render/gpu-time.js?v=1-gl2a';
import {makeContactShadows,avatarSkylightFactor} from '../render/contact-shadows.js?v=1-gl2a';
import {makeDynamicResolution} from '../render/dynamic-resolution.js?v=2';
import {viewPlanes,boxInView,meshBounds,chunkInView,hiddenSections,drawOutsideSections,unionMeshBounds} from '../render/view-culling.js?v=sections1';
import {makeWallOcclusion} from '../render/wall-occlusion.js?v=1';
import {makeFramePacer,renderPixelSize} from '../render/frame-pacing.js?v=retro1-perf1080p1';

import {makeTerrainSubmission} from '../render/terrain-submission.js?v=3-gl2a';
import {isGL2,legacyPair,unlitSun} from '../render/gl-profile.js?v=1';
import {nearIndexMesh} from '../render/near-index-mesh.js?v=1-unroll1';

import {makeBodyImpact} from '../player/body-impact.js?v=1';
import {makeVisualRope} from '../render/visual-rope.js?v=1';

const canvas = document.querySelector('#game');
const glParams=new URLSearchParams(location.search);
const meshQueueLegacy=glParams.get('meshQueue')==='legacy';
const workloadProfile=glParams.get('perf');
if(workloadProfile==='cpu'||workloadProfile==='workload'){
  // CPU-first keeps the faster assembly and exact shadow-cache paths.
  // The combined profile additionally trades index packing for lower uploads.
  const settings={renderer:'gl2',meshAssembly:'fast',shadowNearReuse:'1'};
  if(workloadProfile==='workload')Object.assign(settings,{nearMesh:'index',lodFast:'1',chunkLead:'camera'});
  for(const [key,value] of Object.entries(settings))if(!glParams.has(key))glParams.set(key,value);
}
const contextOptions={alpha:true,antialias:false,depth:true,stencil:false,preserveDrawingBuffer:false,powerPreference:'high-performance'};
const gl=(glParams.get('renderer')==='gl2'?canvas.getContext('webgl2',contextOptions):null)??canvas.getContext('webgl',contextOptions);
const nativeGL2=isGL2(gl);
const nearIndexEnabled=glParams.get('nearMesh')==='index';
const meshAssemblyEnabled=glParams.get('meshAssembly')==='fast';
const faceCacheEnabled=glParams.get('meshLight')!=='legacy';
const caveFaceBatchEnabled=glParams.get('caveLight')!=='legacy';
const terrainLightFlood=glParams.get('lightFlood')==='legacy'?blockLight:localBlockLight;
const pagedSkyEnabled=glParams.get('meshLight')==='paged';
const denseSkyColumnsEnabled=glParams.get('skyColumns')!=='legacy';
const meshLightCodeEnabled=glParams.get('meshLightCode')==='1';
const meshVertexPagesEnabled=glParams.get('meshVerts')==='pages';
const meshPagePoolEnabled=meshVertexPagesEnabled&&glParams.get('meshPagePool')==='1';
const finishWetChunkInSlice=glParams.get('waterMeshFinish')==='1';
const packWaterCorners=glParams.get('waterMeshCorners')==='1';
const useWaterIndices=glParams.get('waterMeshIndex')==='1';
const solidCullEnabled=['lazy','mask'].includes(glParams.get('meshCull'));
const solidMaskEnabled=glParams.get('meshCull')==='mask';
const shadowMode=glParams.get("gl2shadow");
if(nativeGL2&&(shadowMode==="native"||shadowMode==="pcf"))enableNativeShadowMaps(gl,shadowMode);
const terrainSubmission=makeTerrainSubmission(gl,glParams.get('terrainSubmit')==='legacy');

const ui = {
  intro: document.querySelector('#intro-panel'),
  enter: document.querySelector('#enter-button'),
  pause: document.querySelector('#pause-panel'),
  multiplayer: document.querySelector('#pause-multiplayer-dialog'),
  resume: document.querySelector('#resume-button'),
  sourcePill: document.querySelector('#source-pill'),
  sourceStatus: document.querySelector('#source-status'),
  hud: document.querySelector('#hud'),
  crosshair: document.querySelector('#crosshair'),
  targetName: document.querySelector('#target-name'),
  hotbar: document.querySelector('#hotbar'),
  slots: document.querySelector('#slots'),
  selectedName: document.querySelector('#selected-name'),
  inventory: document.querySelector('#inventory-panel'),
  inventoryItems: document.querySelector('#inventory-items'),
  inventorySlot: document.querySelector('#inventory-slot'),
  closeInventory: document.querySelector('#close-inventory'),
  coordinates: document.querySelector('#coordinates'),
  hint: document.querySelector('#action-hint'),
  debug: document.querySelector('#debug-panel'),
  toast: document.querySelector('#toast'),
  viewButton: document.querySelector('#view-button'),
  modelFile: document.querySelector('#model-file'),
  modelStatuses: document.querySelectorAll('[data-avatar-status]'),
};

const STORAGE_KEY = 'minecraft-java-26.3-web-spike-world-v2';
const SURVIVAL_WORLD='wildgrid-survival-world-v1';
const SURVIVAL_POS=WORLD_SAVE_FIELDS.survivalPosition,CREATIVE_POS=WORLD_SAVE_FIELDS.creativePosition;
let mode='creative',profile='highlands',archivedEdits=[],separateHighlands=false,activeWorld=null;
let roomCoreAccess=null,roomEditActor=null,coreRevision=0,coreIndex=null,corePrefs=null,remoteOwnedCores=[];
let roomConnection=null,roomWorld=null,worldAnchors=[];
const roomStore=new Map(),roomEditKeys=new Set();
let roomRigVersion=0,roomRigEdits=null,roomRigPending=null;
const ROOM_RIG_LIMIT=MAX_VEHICLE_BLOCKS;
function roomRigLayout(){
  const v=platformDemo;if(!roomWorld?.isHost||!v?.roomRevision)return;
  return v.roomLayout;
}
function roomRigMotion(){
  const v=platformDemo;if(!v?.roomRevision)return;
  const q=[v.x,v.y,v.z,Math.atan2(Math.sin(v.yaw??0),Math.cos(v.yaw??0)),v.pitch??0,v.roll??0,v.divePitch??0,v.speed??0].map(n=>Math.round(n*1000)/1000);
  return [v.roomRevision,...q,v.netPilot?.id??null,v.netPilot?.helm??null];
}
let roomRigLanding=null,roomRigArrival=null;
function receiveRoomRig(layout,landing){
  if(!roomWorld&&worldLoad?.room){roomRigPending=layout;return true;}
  if(!roomWorld||roomWorld.isHost)return false;
  if(layout===null){if(platformDemo?.roomRevision){
    platformDemo=null;helmCamera=null;pressed.clear();
    if(Array.isArray(landing)&&landing.length===3&&landing.every(Number.isFinite)&&landing[1]>=1&&landing[1]<=WORLD_CEILING+2&&Math.abs(landing[0])<1e6&&Math.abs(landing[2])<1e6)putPlatformRider(...landing);
  }return true;}
  if(!validRigSave(layout,id=>BLOCK_BY_ID.has(id))||layout.cells.length>ROOM_RIG_LIMIT||!Number.isSafeInteger(layout.rev))return false;
  const v=bindRig(createVehicle(layout.origin,layout.cells,layout.hull,layout.core,rigCellArt));
  Object.assign(v,{yaw:layout.yaw??0,pitch:layout.pitch??0,roll:layout.roll??0,divePitch:layout.divePitch??0,
    markerOrigin:layout.markerOrigin,roomRevision:layout.rev,running:true,helmDirect:true});
  const previous=platformDemo;
  const replacing=layout.transition&&previous?.roomRevision&&previous.markerOrigin?.join(',')===v.markerOrigin?.join(',');
  const feet=replacing&&layout.transition==='edit'&&rigOnDeck(previous,player)?vehicleLocal(previous,player.x,player.y,player.z):null;
  if(replacing){
    if(previous.pilot&&rigPart(vehicleCellType(v,...previous.pilot))===RIG_HELM)v.pilot=previous.pilot;
    if(helmCamera?.rig===previous)helmCamera.rig=v;
    if(rigGuide?.vehicle===previous)rigGuide.vehicle=v;
  }
  platformDemo=v;
  if(layout.transition==='home'&&replacing)markVehicleArrival(v);
  const at=layout.arrival;
  if(layout.transition==='home'&&Array.isArray(at)&&at.length===3&&at.every(Number.isFinite)&&
     Math.hypot(at[0]-v.x,at[1]-v.y,at[2]-v.z)<=(v.turnRadius??1)+5&&at[1]>=0&&at[1]<=WORLD_CEILING+2){
    closeInventory(false);pressed.clear();putPlatformRider(...at);vitals.resetFall();if(!vehicleArrivalFx?.paired)flashWarp('arrival');updateChunkWindow();updateTarget();
    if(ui.pause.hidden&&!worldMap?.isOpen&&!liveWorldMenu()&&!isDead())playing=true;
  }else if(feet){
    const p=vehicleOrigin(v,...feet);
    const floor=rigSafeFooting(v,...p,player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT,.36);
    if(floor!==null){[player.x,player.y,player.z]=p;player.y=floor;player.grounded=true;}
  }
  return true;
}
function receiveRoomHullEdit(delta){
  const v=platformDemo;
  if(!v||!delta||delta.from!==v.roomRevision||!Number.isSafeInteger(delta.to)||delta.to<=delta.from||
     !Array.isArray(delta.rows)||delta.rows.length<1||delta.rows.length>2||
     !delta.rows.every(row=>Array.isArray(row)&&row.length===4&&row.slice(0,3).every(Number.isSafeInteger)&&
       containsCell(v,...row.slice(0,3))&&(row[3]===null||BLOCK_BY_ID.has(row[3]))))return false;
  const previousAir=v.airCells,removed=[];
  for(const [x,y,z,id] of delta.rows){
    const k=platformKey(x,y,z);
    if(id===null){if(v.blocks.has(k))removed.push(v.blocks.get(k));v.blocks.delete(k);}
    else insertVehicleCell(v,x,y,z,id,rigCellArt(id,v.marine),false);
  }
  refreshVehicle(v);
  for(const cell of removed)beginVehicleBreach(v,cell,previousAir);
  v.roomRevision=delta.to;
  return true;
}
function receiveRoomRigMotion(row){
  const v=platformDemo;
  if(!v?.roomRevision||!Array.isArray(row)||row.length!==11||row[0]!==v.roomRevision||!row.slice(1,9).every(Number.isFinite))return;
  if(Math.abs(row[1])>1e6||row[2]<0||row[2]>WORLD_CEILING+1||Math.abs(row[3])>1e6||row.slice(4,8).some(n=>Math.abs(n)>7))return;
  v.netGoal=row.slice(1,9);v.netActive=row[9]===roomWorld.member;
  if(v.netActive){
    const h=row[10];if(Array.isArray(h)&&h.length===3&&h.every(Number.isSafeInteger)&&rigPart(vehicleCellType(v,...h))===RIG_HELM)v.pilot=h;
  }else if(v.pilot){v.pilot=null;helmCamera=null;pressed.clear();}
}
function stepRoomRigGuest(v,dt){
  if(!v.netGoal)return !!v.pilot;
  const on=!!v.pilot||rigOnDeck(v,player),feet=on?vehicleLocal(v,player.x,player.y,player.z):null;
  const before=mode==='survival'&&v.netActive&&v.pilot&&playing?{x:v.x,z:v.z}:null;
  const goal=v.netGoal,snap=Math.hypot(goal[0]-v.x,goal[1]-v.y,goal[2]-v.z)>7,blend=snap?1:1-Math.exp(-20*dt);
  if(snap&&riderMotion?.rig===v)riderMotion=null;
  for(const [i,k] of ['x','y','z','yaw','pitch','roll','divePitch','speed'].entries()){
    let d=goal[i]-(v[k]??0);if(i===3)d=Math.atan2(Math.sin(d),Math.cos(d));v[k]=(v[k]??0)+d*blend;
  }
  if(feet){
    const p=vehicleOrigin(v,...feet),height=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
    const floor=rigSafeFooting(v,...p,height,.28);
    if(floor!==null){[player.x,player.y,player.z]=p;player.y=floor;player.grounded=true;player.velocityY=0;}
  }
  if(before&&!snap){
    const input=roomRigInput();
    mastery.gainActivity('driving',driveExperience(dt,!!(input?.[0]||input?.[3]),before,v));
  }
  if(v.pilot){player.moving=false;return true;}
  return false;
}
function roomRigInput(){
  if(!platformDemo?.pilot||!platformDemo.roomRevision)return;
  if(!playing||liveWorldMenu()||isDead())return [0,0,0,0,player.yaw,player.pitch,0];
  return [Math.sign(Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0)),Math.sign(Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0)),
    Number(pressed.has('Space')||touch?.jumpHeld)-Number(pressed.has('KeyC')||touch?.sneaking),Number(pressed.has('AirKeyE')||pressed.has('KeyE'))-Number(pressed.has('AirKeyQ')||pressed.has('KeyQ')),
    player.yaw,player.pitch,Number(pressed.has('AltLeft')||pressed.has('AltRight'))];
}
function readRemoteRigInput(id,row,now){
  const v=platformDemo;if(v?.netPilot?.id!==id)return;
  if(!Array.isArray(row)||row.length!==7||!row.every(Number.isFinite))return;
  if(row.slice(0,4).some(n=>!Number.isInteger(n)||Math.abs(n)>1)||Math.abs(row[4])>1e7||Math.abs(row[5])>1.6)return;
  v.netPilot.input=row;v.netPilot.at=now;
}
function roomRigCommand(peer,request,notice=showToast){
  if(!roomWorld?.isHost||!Array.isArray(request)||![4,5].includes(request.length)||!request.slice(1,4).every(Number.isSafeInteger))return;
  const [cmd,x,y,z,selection]=request,pos=[x,y,z],v=platformDemo;
  if(request.length===5&&!['assemble','home','cancelHome'].includes(cmd))return;
  try{
    if(cmd==='home'||cmd==='cancelHome'){
      if(!v?.roomRevision||selection!==v.roomRevision||v.netPilot?.id!==peer.id||
         pos.some((n,i)=>n!==v.netPilot.helm[i])||!roomCoreAccess?.mayDrive(peer.id,v.markerOrigin))
        throw Error('Only the current pilot with Core access can return the vehicle.');
      if(cmd==='cancelHome'){cancelVehicleJump(peer.id);return;}
      notice(beginVehicleJump(peer.id,true)?'Vehicle jump charging for 10 seconds.':'Could not start the jump. Check the pad and refresh all players.');return;
    }
    if(cmd==='exit'){
      if(v?.netPilot?.id===peer.id){v.netPilot=null;brakeVehicle(v);}
      return;
    }
    if(cmd==='assemble'){
      if(!validRoomCell(...pos)||!vehicleCore(rigRead(...pos))||Math.hypot(peer.x-pos[0]-.5,peer.y+1-pos[1],peer.z-pos[2]-.5)>7)throw Error('Move closer to the Core.');
      if(!roomCoreAccess?.mayDrive(peer.id,pos))throw Error('This Core is protected.');
      notice(activateRig(pos,false,peer.id,selection));return;
    }
    if(!v?.roomRevision||!roomCoreAccess?.mayDrive(peer.id,v.markerOrigin))throw Error('This vehicle is protected.');
    const cell=v.blocks.get(platformKey(...pos));
    if(!cell)throw Error('No vehicle block here.');
    const q=vehicleOrigin(v,...pos.map(n=>n+.5));
    if(Math.hypot(peer.x-q[0],peer.y+1-q[1],peer.z-q[2])>7)throw Error('Move closer to the vehicle.');
    if(cmd==='dock'&&vehicleCore(cell.id)){
      notice(dockRig(peer.id));return;
    }
    if(cmd==='mount'&&rigPart(cell.id)===RIG_HELM){
      if(v.pilot||v.netPilot)throw Error('The Helm is already in use.');
      const y=vehicleDeckHeight(v,peer.x,peer.y,peer.z,.24);
      if(y===null||Math.abs(y-peer.y)>.23)throw Error('Stand on the deck to use the Helm.');
      brakeVehicle(v);v.running=true;v.helmDirect=true;
      v.netPilot={id:peer.id,helm:pos,at:performance.now(),input:Array(7).fill(0)};
      notice('Helm active. W/S thrust, A/D steer, X exit.');return;
    }
  }catch(e){notice(e.message);}
}
function writeRigWorld(rows){
  roomRigEdits=roomWorld?.isHost?[]:null;
  try{for(const r of rows)world.edit(...r);return roomRigEdits;}
  finally{roomRigEdits=null;}
}
function publishRigWorld(rows){
  if(!rows)return;
  for(const r of rows)roomEditKeys.add(r.slice(0,3).join(','));
  roomWorld.publishVehicleEdits(rows);
}

let remoteAvatars,roomNameLayer,sharedLibraryModel=null;
function syncRoomAppearance(){roomWorld?.setAppearance(sharedLibraryModel,modelAnimation>=0?modelAnimation:modelPose,wornSkin?.ref?.startsWith('local:')?null:(wornSkin?.ref??null)); }
let wornSkin=null,skinRenderer=null,skinApplyRevision=0,vanillaModelRenderer=null;
const inRoomSave=()=>activeWorld?.id?.startsWith('room:')===true;
const gameStorage={
 getItem:key=>inRoomSave()?roomStore.get(key)??null:localStorage.getItem(key),
 setItem:(key,value)=>inRoomSave()?void roomStore.set(key,value):localStorage.setItem(key,value),
};
const primaryProfile=which=>JSON.parse(localStorage.getItem(HEIGHT_FIELDS[which+'Profile'])||'"highlands"');
const worldSlotKey=key=>activeWorld?slotKey(activeWorld.id,key):separateHighlands?highlandsKey(key):key;
const anchorStorageKey=()=>activeWorld?worldSlotKey(WORLD_SAVE_FIELDS[mode+'Worldgen']):WORLD_SAVE_FIELDS[mode+'Worldgen'];
const hotbarKey=()=>activeWorld?worldSlotKey(HOTBAR_STORAGE_KEY):HOTBAR_STORAGE_KEY;
const groundHeight=(x,z)=>terrainHeight(x,z,profile);
let skyWhaleTime=0,skyWhaleProfile,skyWhaleRoute,skyWhaleAt=-1,skyWhalePose;
function currentSkyWhale(){
  if(skyWhaleProfile!==profile||!skyWhaleRoute){
    const terrain=skyWhaleProfile=profile;
    skyWhaleRoute=makeSkyWhaleFlight((x,z)=>vistaSurface(x,z,terrain).y,(x,z)=>{
      let top=-Infinity;
      for(const ruin of terrain?.skyRuins?.area(Math.floor(x)-77,Math.floor(z)-77,155)??[]){
        top=Math.max(top,Math.min(WORLD_CEILING,ruin.y+(ruin.kind==='island'?8:ruin.h+7)));
      }
      return top;
    });
    skyWhaleAt=-1;
  }
  if(skyWhaleAt!==skyWhaleTime){skyWhaleAt=skyWhaleTime;skyWhalePose=skyWhaleRoute(skyWhaleTime);}
  return skyWhalePose;
}
const inventoryScope=key=>mode==='creative'?(key==='mcweb-survival-inventory-v1'?'wildgrid-creative-cargo-v1':key==='wildgrid-survival-furnaces-v1'?'wildgrid-creative-forges-v1':key==='wildgrid-survival-drops-v1'?'wildgrid-creative-drops-v1':key):key;
const personalRoomKeys=new Set([SKILL_KEY,'mcweb-survival-inventory-v1','wildgrid-creative-cargo-v1','wildgrid-craft-tracker-v1','wildgrid-survival-vitals-v1','wildgrid-survival-drops-v1']);
const roomPersonalKey=key=>inRoomSave()&&activeWorld?.guestWorldKey&&personalRoomKeys.has(inventoryScope(key))?'wildgrid-coop:'+activeWorld.guestWorldKey+':'+inventoryScope(key):null;
const survivalStorage={
  getItem(key){const personal=roomPersonalKey(key);return personal?localStorage.getItem(personal):gameStorage.getItem(worldSlotKey(inventoryScope(key)));},
  setItem(key,value){const personal=roomPersonalKey(key);return personal?localStorage.setItem(personal,value):gameStorage.setItem(worldSlotKey(inventoryScope(key)),value);}
};
let hostedWorldKey=null;
const coreOwnersKey=()=>worldKey()+':core-owners-v1';
function readCoreOwners(){try{const rows=JSON.parse(localStorage.getItem(coreOwnersKey()));return Array.isArray(rows)?rows:[];}catch{return [];}}
function saveCoreOwners(rows){try{localStorage.setItem(coreOwnersKey(),JSON.stringify(rows));}catch{}}
function sharedSaveId(){
  const key=worldSlotKey(mode==='survival'?'wildgrid-coop-id-v1':'wildgrid-creative-coop-id-v1');let value=localStorage.getItem(key);
  if(!/^[a-f0-9]{32}$/.test(value??'')){
    value=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    localStorage.setItem(key,value);
  }
  return value;
}
const expedition=makeExpedition(survivalStorage),resonance=makeResonance();
const mastery=makeSkills(survivalStorage,(lane,lv,unlocks)=>{if(playing)showToast((unlocks.map(s=>s.name).join(', ')||lane+' Lv '+lv)+' / Skills (K)');});
const skillMeters=makeSkillMeters(document.querySelector('#skill-meters'),mastery);
const skillRoomRole=()=>roomWorld?(roomWorld.isHost?'host':'guest'):'';
const smeltingNodes=new Set(SKILL_LANES.smelting.nodes.map(n=>n.id));
const skill=id=>mode==='survival'&&!roomMasteryLimit(skillRoomRole(),id,smeltingNodes.has(id)?'smelting':'')&&mastery.has(id);
const skillBonus=key=>mode==='survival'&&!roomMasteryLimit(skillRoomRole(),key)?mastery.bonus(key):0;
function driverAboard(v=platformDemo){
  return mode==='survival'&&!debugFlight&&!creativeFlying&&!player.gliding&&v?.assembled&&
    player.grounded&&vehicleDeckHeight(v,player.x,player.y,player.z,.09)!==null;
}
const skillsLaunch=document.querySelector('#skills-launch');
const skillPanel=makeSkillPanel(document.querySelector('#skills-panel'),mastery,{close:closeSkills,effectLimit:(lane,n,i)=>roomMasteryLimit(skillRoomRole(),n.keys.length===3?n.keys[i]:i===0?n.id:n.keys[i-1],lane),roomRole:skillRoomRole});
let skillRelock=false;
function openSkills(){
  if(!started||!playing||mode!=='survival'||debugFlight||isDead()||liveWorldMenu()||!ui.pause.hidden)return;
  skillRelock=document.pointerLockElement===canvas;
  playing=false;pressed.clear();mouseDragging=false;cancelThrow();stopMining();cancelPing();flightTap.reset();
  skillPanel.show();if(skillRelock)document.exitPointerLock();touch?.sync();
}
function closeSkills(resume=true){
  if(!skillPanel.open)return;
  skillPanel.hide();mastery.save();
  if(resume&&started&&!isDead()){playing=true;canvas.focus();if(skillRelock)requestPointer();}
  skillRelock=false;touch?.sync();
}
skillsLaunch.onclick=openSkills;
function avoidWear(id,chance=.30){return (skill(id)&&Math.random()<chance)||(Math.random()<((skill('care')?.25:0)+skillBonus('gear')));}
const vitals=createVitals(survivalStorage),dayClock=makeDayClock(survivalStorage),
  furnaces=makeFurnaces(survivalStorage,{skills:()=>({char:skill('char_heat'),kindling:skill('kindling'),stone:skill('stone_heat'),metal:skill('metal_heat'),xp:skill('forge_xp'),rich:skill('rich_heat'),hot:skill('hot'),fuel:skill('fuel'),yield:skill('yield'),parallel:skill('parallel'),speedBonus:skillBonus('smelt'),fuelBonus:skillBonus('fuel'),glassBonus:skillBonus('glass'),oreBonus:skillBonus('ingot')}),
    produced:n=>{if(mode==='survival'&&(!roomWorld||roomWorld.isHost))mastery.gainActivity('smelting',n);}}),farm=makeFarm(survivalStorage);
let farmElapsed=0,nextGrassScan=0;
const grassGrowth=makeGrassGrowth(survivalStorage);
const clockHud=document.querySelector('#world-clock');
const chatButton=document.querySelector('#game-chat-launch');
const DAY_TINT=[1,1,1];
let drawSurvivalSky=null,drawGloam=null,drawWildlife=null,waterReflection=null,terrainVista=null,terrainCloudField=null;
const vistaVisibility=createVistaVisibility();
let mobArt=null;
const anomalies=createAnomalyField(),anomalyArt=new Map();
const mobAppearances=new Map(),mobArtLoads=new Map(),artCorpses=[];
const byWildKind=MOB_KEYS.slice(0,3);
let mobArtRefresh=0;
async function refreshMobArt(){
  if(!mobArt)return;
  const epoch=++mobArtRefresh,published=await readMobArtManifest();
  if(mobArtRefresh!==epoch)return;
  const keys=Object.keys(MOB_ART),jobs=keys.map(async key=>{
    const token={};mobArtLoads.set(key,token);
    const current=()=>mobArtRefresh===epoch&&mobArtLoads.get(key)===token;
    try{
      const record=await readMobModel(key).catch(()=>null),release=published[key];
      const candidates=[];
      if(record)candidates.push([record.revision,()=>record.text,false]);
      if(release)candidates.push([release.file,()=>publishedMobSource(release),false]);
      if(key!=='sky-whale'&&key!=='brambleback')candidates.push(['stock',()=>defaultMobSource(key),true]);
      if(!current())return;
      for(const [revision,source,native] of candidates){
        if(mobAppearances.get(key)?.revision===revision)return;
        try{
          const asset=await mobArt.prepare(await source(),key,native);
          if(!current()){asset.dispose();return;}
          mobAppearances.get(key)?.asset.dispose();
          mobAppearances.set(key,{revision,asset});
          if(Object.hasOwn(ANOMALY_FIELDS,key))anomalyArt.set(key,asset);
          return;
        }catch(error){if(!current())return;console.warn('Mob artwork unavailable:',key,revision,error);}
      }
      // These two have procedural originals rather than a stock BBModel.
      if(current()&&(key==='sky-whale'||key==='brambleback')){mobAppearances.get(key)?.asset.dispose();mobAppearances.delete(key);}
    }catch(error){if(current())console.warn('Keeping previous mob appearance:',key,error);}
    finally{if(mobArtLoads.get(key)===token)mobArtLoads.delete(key);}
  });
  // Rare encounters can finish loading in the background without holding the menu.
  await Promise.all(jobs.filter((_,i)=>!Object.hasOwn(ANOMALY_FIELDS,keys[i])));
}
const creativeSky=daylightAt(DAY_LENGTH*.24);
let creativeMinute=null;
const CREATIVE_WEATHER_KEY=WORLD_SAVE_FIELDS.creativeWeatherTime,weatherView=createWeatherView();
let creativeWeatherSeconds=0,creativeWeatherSave=0,weatherPreset='auto',seasonPreview='auto',weatherSample=null,weatherSampleAt=0;
let drawPrecipitation=null,weatherParticles=0,snowCover=null,weatherSnowAmount=0,weatherSnowPreview=0,snowDrawn=0;
let snowStride=0,snowFoot=1;
const noFoliage=new Float32Array([1,1,1,0]);
const weatherLabels={spring:'Spring',summer:'Summer',autumn:'Autumn',winter:'Winter',clear:'Clear',rain:'Rain',fog:'Fog',snow:'Snow',wind:'Wind'};
const weatherThai={spring:'ใบไม้ผลิ',summer:'ร้อน',autumn:'ใบไม้ร่วง',winter:'หนาว',clear:'ฟ้าใส',rain:'ฝน',fog:'หมอก',snow:'หิมะ',wind:'ลมแรง'};
const weatherLabel=key=>(portalThai()?weatherThai:weatherLabels)[key]??key;
function saveCreativeWeather(){
  if(mode!=='creative'||roomWorld)return;
  try{survivalStorage.setItem(CREATIVE_WEATHER_KEY,JSON.stringify(creativeWeatherSeconds));}catch{}
  creativeWeatherSave=0;
}
function weatherZone(x,z){
  const col=world.chunks.get(chunkCoord(x)+','+chunkCoord(z))?.blocks.columns[(z&15)*16+(x&15)];
  return col?columnZone(col):biomeAt(x,z,profile);
}
function localWeather(seconds){
  return weatherAt({seconds,seed:profile?.seed??activeWorld?.seed??0,
    biome:weatherZone(Math.floor(player.x),Math.floor(player.z)),preset:weatherPreset,season:seasonPreview});
}
function runWeatherCommand(line){
  const [cmd,arg,...rest]=line.toLowerCase().trim().split(/\s+/),isSeason=cmd==='/season';
  const reply=(text,kind='system')=>[{text,kind}];
  if(!started||roomWorld&&mode==='creative')return reply('Weather previews are for local worlds. Survival rooms use the host clock.','error');
  if(rest.length)return reply('Use /weather or /season followed by one preset.','error');
  if(arg&&arg!=='status'){
    const choices=isSeason?['auto',...SEASONS]:WEATHER_PRESETS;
    if(!choices.includes(arg))return reply(cmd+' '+choices.join(' | '),'error');
    if(roomWorld)return reply('Weather and season overrides are only available in single-player.','error');
    if(isSeason)seasonPreview=arg;else {if(weatherPreset==='auto'&&arg!=='auto')weatherSnowPreview=weatherSnowAmount;weatherPreset=arg;}
    weatherSampleAt=0;
  }
  const w=localWeather(mode==='survival'?dayClock.seconds:creativeWeatherSeconds);
  return reply(weatherLabel(w.season)+' '+w.seasonDay+'/'+SEASON_DAYS+' · '+weatherLabel(w.kind)+' · '+Math.round(w.temperature)+'°C'+(seasonPreview!=='auto'||weatherPreset!=='auto'?' (preview)':''));
}
const rainRoof=id=>{const block=BLOCK_BY_ID.get(id);return !!id&&(block?.fluid||!block?.plant&&(!block?.cutout||isGlassBuilding(id)||/leaves|needles/.test(id)));};
const precipitationRoof=(x,z)=>world.loaded(x,z)?world.roofY(x,z,rainRoof)+1:Infinity;
const snowPrecipitationRoof=(x,z)=>snowZone(weatherZone(x,z),weatherSample?.season)?precipitationRoof(x,z):Infinity;
const snowRoof=(x,z)=>{
  const top=precipitationRoof(x,z);
  if(!Number.isFinite(top)||top<1)return Infinity;
  const id=world.getMeshType(x,top-1,z),b=BLOCK_BY_ID.get(id);
  return b?.fluid||b?.partial||!id||id==='snow_block'||id==='magma_block'?Infinity:top;
};
const DROP_KEY='wildgrid-survival-drops-v1';
let dropsDirty=false;
function floatingWaterline(x,y,z){
  // Probe down far enough to follow a rising crest, but only attract a dry item
  // once it has reached the actual wave surface.
  const bx=Math.floor(x),bz=Math.floor(z);
  const base=Math.floor(y-.54);
  for(let level=base+1;level>=base;level--){
    const h=world.waterSurface(bx,level,bz);
    if(!h||!waterAt(x,level+h*.5,z))continue;
    const line=level+h;
    if(h===1)return line+.8;
    return line+swimSwell(x,z,line,previewClock*.001,waterAt);
  }
  return null;
}
const drops=createWorldDrops({waterline:floatingWaterline,solid:(x,y,z)=>solidBlock(getBlock(x,y,z)),loaded:(x,z)=>world.loaded(x,z),minY:WORLD_FLOOR+1,isItem:isKnownItemProxy,
  mergeMotion:()=>!reducedDamageMotion.matches,
  roots:id=>mode==='survival'&&!roomWorld&&Object.hasOwn(FORESTRY_SAPLINGS,id),plant:plantFallenSapling,
  transfer:stepLoosePortalItem,transferEnabled:()=>portalIndex.size>0&&localPortals(),activeAway:stepAwayPortalItem,
  hasSpace:item=>mode==='survival'&&survival.slots.some(slot=>!slot||slot.id===item.id&&(slot.wear??0)===(item.wear??0)&&slot.count<stackLimit(item.id)),
  collect:(stack,at)=>{const count=survival.addStack(stack);if(count<stack.count){foley.play('pickup',stack.id,.72);if(at)pixelSpark(at,.65,'pickup');}return count;},canCollect:(item,p)=>mobSight(p.x,p.y+.6,p.z,item.x,item.y,item.z),changed:()=>{dropsDirty=true;}});
function plantFallenSapling(drop,canReach){
  if(mode!=='survival'||roomWorld||!started||!forestry.hasNurserySpace())return false;
  const id=drop.id;
  const cell=fallenSaplingSite(drop,(x,y,z)=>{
    if(y<=WORLD_FLOOR+1||y+8>WORLD_CEILING||!world.loaded(x,z)||
      !canPlantSapling(getBlock(x,y-1,z)?.type)||getBlock(x,y,z)||getBlock(x,y+1,z)||getBlock(x,y+2,z)||getBlock(x,y+3,z)||
      ambientWaterAt(x+.5,y+.18,z+.5)||npcHomeContains(x,y,z,true)||!canRoomCoreEdit(x,y,z,id))return false;
    if([player,...playerNpcs].some(a=>Math.abs(a.y-y)<1.4&&Math.hypot(a.x-x-.5,a.z-z-.5)<.84))return false;
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      if(a*a+b*b>5)continue;
      for(const h of [-1,0,1,2]){
        const t=getBlock(x+a,y+h,z+b)?.type;
        if(Object.hasOwn(FORESTRY_SAPLINGS,t)||saplingForLog(t))return false;
      }
    }
    return canReach(x+.5,y+.29,z+.5);
  });
  if(!cell||!setEditedBlock(...cell,id))return false;
  queueSave(false);
  return true;
}
function isKnownItemProxy(id){return isKnownItem(id);}
function saveDrops(force=false){if(!dropsDirty&&(!force||!drops.items.length))return;try{survivalStorage.setItem(DROP_KEY,JSON.stringify(drops.snapshot()));dropsDirty=false;}catch{}}
const mobTerrainMalus=b=>{const type=b?.type;return type==='lava'||type==='magma_block'||type==='cactus'?5:
  type==='water'||type==='sea_kelp'?1.1:0;};
const mobBlocked=b=>solidBlock(b)&&!doorIsOpen(b.type)||b?.type==='cactus'||b?.type==='water'||b?.type==='lava'||b?.type==='sea_kelp';
const mobNavigation=createMobNavigation({
  barrier:mobPortalBarrier,
  loaded:(x,z)=>world.loaded(x,z),
  blocked:(x,y,z)=>mobBlocked(getBlock(x,y,z)),
  hazard:(x,y,z)=>mobTerrainMalus(getBlock(x,y,z)),
  support:(x,y,z,spec)=>{const b=getBlock(x,y,z);return solidBlock(b)&&!isChest(b.type)&&!isDoor(b.type)&&b.type!=='magma_block'&&b.type!=='cactus'&&(!spec.wildlife||!/log|leav|needles|cactus/.test(b.type));},
});
const mobs=makeNightMobs({ground:mobGround,spawnGround:nightSpawnGround,dayGround:brambleGround,clearSight:mobSight,ward:torchWard,navigation:mobNavigation,loaded:(x,z)=>world.loaded(x,z)});
// Offline Player NPCs: runtime actors, separate from saved player appearance and online peers.
const playerNpcs=[];
const npcSoil=new Set(['grass','dirt','coarse_dirt','rooted_dirt','sand','red_sand','gravel','stone','deepslate','snow_block','clay','podzol','moss_block','mycelium']);
let npcSerial=0,npcTurn=0,npcDebug=false,npcHomes=null;
const npcHomeKey=()=>worldKey()+':npc-homes-v1';
function npcHomeZones(){
  if(npcHomes)return npcHomes;
  try{
    const rows=JSON.parse(localStorage.getItem(npcHomeKey())||'[]');
    npcHomes=Array.isArray(rows)?rows.slice(0,32).filter(r=>Array.isArray(r)&&r.length===4&&r.every(Number.isSafeInteger)&&r[3]>=6&&r[3]<=64):[];
  }catch{npcHomes=[];}
  return npcHomes;
}
function npcHomeContains(x,y,z,allowCamp=false){
  const inside=(r,n)=>r&&Math.hypot(x+.5-r[0],z+.5-r[2])<=n+1;
  return !allowCamp&&inside(dayClock.camp,20)||npcHomeZones().some(r=>inside(r,r[3]));
}
// Cosmetic ground props never count as a nearby structure or unsafe work obstruction.
function npcPassiveDecor(block){
  const id=block?.type;
  return !!id&&(isReplaceableCover(id)||id==='torch');
}
function npcCanEdit(phase,m,action,x,y,z){
  if(!started||roomWorld||!m.terrain||!validRoomCell(x,y,z)||y<=WORLD_FLOOR||
    !world.loaded(x,z)||npcHomeContains(x,y,z)||world.getEdit(x,y,z)!==undefined||
    Math.hypot(x+.5-m.x,z+.5-m.z)>1.64||Math.abs(y-m.y)>1.1||
    !canRoomCoreEdit(x,y,z,action==='break'?null:'cobble'))return false;
  if(readCoreOwners().some(r=>Number.isFinite(r?.[0])&&Math.hypot(r[0]-x,r[2]-z)<20))return false;
  // Even without a marked home, keep a buffer around actual player-built blocks.
  // A previous NPC scaffold must not stop a later scaffold; other edits do.
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=-2;dy<=3;dy++){
    const a=x+dx,b=y+dy,c=z+dz;
    if(!world.loaded(a,c))return false;
    const change=world.getEdit(a,b,c);
    if(change!==undefined&&!m.npcEdits?.has([a,b,c].join(','))){
      const block=getBlock(a,b,c);if(block&&!npcPassiveDecor(block))return false;
    }
  }
  const type=getBlock(x,y,z)?.type;
  if(action==='break'){
    if(!npcSoil.has(type)||Object.hasOwn(BIOME_DECOR,getBlock(x,y+1,z)?.type))return false;
  }else{
    if(type||blockIntersectsPlayer(x,y,z,'cobble')||playerNpcs.some(n=>
      n.x+.3>x&&n.x-.3<x+1&&n.z+.3>z&&n.z-.3<z+1&&n.y+1.8>y&&n.y<y+1))return false;
    if(axesNpc.every(([dx,dz])=>!solidBlock(getBlock(x+dx,y,z+dz)))&&!solidBlock(getBlock(x,y-1,z)))return false;
  }
  if(phase!=='commit')return true;
  if(!setEditedBlock(x,y,z,action==='break'?null:'cobble'))return false;
  (m.npcEdits??=new Set()).add([x,y,z].join(','));
  if(action==='break')playRoomableBreak(x,y,z,type,null);
  return true;
}
const axesNpc=[[1,0],[0,1],[-1,0],[0,-1]];
const helperDoorClosers=createHelperDoorClosers();
function npcStructural(b){
  return solidBlock(b)&&!doorIsOpen(b.type)&&!BLOCK_BY_ID.get(b.type)?.partial&&!Object.hasOwn(BIOME_DECOR,b.type);
}
function npcHurt(m,damage,cause){
  if(mode!=='survival'||m.dead||!Number.isFinite(damage)||damage<=0)return;
  m.hp=Math.max(0,(m.hp??20)-damage);
  if(m.hp===0){m.dead=cause;return;}
  saveNpcRoster();
}
function npcEscapeBlock(m,p,commit){
  const {x,y,z}=p,type=getBlock(x,y,z)?.type;
  if(mode!=='survival'||roomWorld||!type||!validRoomCell(x,y,z)||y<=WORLD_FLOOR+1||
    npcHomeContains(x,y,z,true)||!canRoomCoreEdit(x,y,z,null)||blockIntersectsPlayer(x,y,z,type))return 0;
  const trunk=type.endsWith('_log');
  if(trunk){
    if(world.getEdit(x,y,z)!==undefined&&!npcTreePart(x,y,z))return 0;
  }else if(!npcMineSafe(p,type))return 0;
  if(['water','lava','sand','red_sand','gravel'].includes(world.getMeshType(x,y+1,z)))return 0;
  const c=npcColony(m),id=inventoryBlock(type);
  let tool=-1,rule=miningRule(id,'');
  for(let i=0;i<c.bag.length;i++){
    const s=c.bag[i];
    if(!s||!toolLife(s.id)||(s.wear??0)>=toolLife(s.id))continue;
    const r=miningRule(id,s.id);
    if(r.drop&&!r.blocked&&(!rule.drop||rule.blocked||r.seconds<rule.seconds)){rule=r;tool=i;}
  }
  if(!rule.drop||rule.blocked||!Number.isFinite(rule.seconds))return 0;
  const bag=bagAdd(c.bag,{id:rule.drop,count:1});if(!bag)return 0;
  if(!commit)return rule.seconds;
  if(rule.wear&&tool>=0)bag[tool].wear=Math.min(toolLife(bag[tool].id),(bag[tool].wear??0)+1);
  if(!setEditedBlock(x,y,z,null)||!survival.commitNpcPacks(m.id,bag))return 0;
  c.bag=bag;saveNpcRoster();saveWorld(false);playRoomableBreak(x,y,z,type,null);return rule.seconds;
}
const playerNpcNav=createPlayerNpcNavigation({
  loaded:(x,z)=>world.loaded(x,z),
  solid:(x,y,z)=>{const b=getBlock(x,y,z);return solidBlock(b)&&!doorIsOpen(b.type);},
  support:(x,y,z)=>npcStructural(getBlock(x,y,z)),
  physicalClear:(x,y,z)=>!terrainPlayerCollides(x,y,z,NPC_NAV_SPEC.height),
  land:(m,fallen)=>npcHurt(m,Math.ceil(fallen-3),'fall'),
  water:(x,y,z)=>ambientWaterAt(x,y,z),
  hazard:(x,y,z)=>['lava','cactus','magma_block'].includes(getBlock(x,y,z)?.type),
  barrier:mobPortalBarrier,
  sees:(a,b)=>mobSight(a.x,a.y+1.32,a.z,b.x,b.y+.85,b.z),
  openDoor:(m,p)=>{
    const x=Math.floor(m.x),y=Math.floor(m.y+.01),z=Math.floor(m.z);
    for(const [dx,dz] of axesNpc){
      if((p.x-m.x)*dx+(p.z-m.z)*dz<=.45)continue;
      const id=getBlock(x+dx,y,z+dz)?.type;
      if(isDoor(id)&&!doorIsOpen(id)&&changeDoor(x+dx,y,z+dz,id,true)){
        if(m.role==='helper'){
          const base=y-(doorPart(id)?.half==='top'?1:0);
          helperDoorClosers.open(readAutoDoor({x:x+dx,y:base,z:z+dz}));
        }
        return true;
      }
    }
    return false;
  },
  edit:npcCanEdit,escapeBlock:npcEscapeBlock,
  hit:m=>{if(mode==='survival')hurtSurvival(2,'man-hunter',m);}
});
const npcCompanion=createCompanionFollow(p=>playerNpcNav.stand(p),(q,p)=>
  playerNpcNav.saferStand(q)&&
  mobSight(q.x,q.y+1.25,q.z,p.x,p.y+.9,p.z)&&
  !mobPortalBarrier(q.x,q.y,q.z,p.x,p.y,p.z,NPC_NAV_SPEC));
const npcPortalFollow=createNpcPortalFollow({
  link:(a,b)=>localPortals()&&portalIndex.next(a)?.id===b.id,
  stand:playerNpcNav.stand,clear:playerNpcNav.clear,
  keep:(m,a,b)=>{
    const end=performance.now()+1100;
    holdPortalItemArea(a.cx,a.cz,end);holdPortalItemArea(m.x,m.z,end);
    holdPortalItemArea(b.cx,b.cz,end);
    for(let t=.33;t<1;t+=.33)holdPortalItemArea(m.x+(a.cx-m.x)*t,m.z+(a.cz-m.z)*t,end);
  },
  travel:(m,next,a,b)=>{
    const now=performance.now();
    const result=portalTravel(portalIndex,[m.x,m.y,m.z],{...next,velocityX:0,velocityY:0,velocityZ:0},NPC_NAV_SPEC.radius,NPC_NAV_SPEC.height,
      now,m.npcPortalCooldown??0,()=>world.loaded(b.x,b.z),(x,y,z,h)=>!playerNpcNav.clear({x,y,z})||playerCollides(x,y,z,h));
    if(!result)return null;
    if(result.pending||result.blocked)return result;
    if(result.source.id!==a.id||result.destination.id!==b.id)return null;
    // Step visibly clear of the exit plane but never through a blocked cell.
    const exit=result.exit,side=result.side,shift=Math.max(0,.60-portalSide(b,exit[0],exit[2])*side);
    for(let i=1;i<=5;i++){
      const t=i/5,x=exit[0]+b.nx*side*shift*t,z=exit[2]+b.nz*side*shift*t;
      if(!playerNpcNav.clear({x,y:exit[1],z})||playerCollides(x,exit[1],z,NPC_NAV_SPEC.height))return {blocked:true};
    }
    return {...result,exit:[exit[0]+b.nx*side*shift,exit[1],exit[2]+b.nz*side*shift]};
  },
  safeExit:(exit,m)=>{
    const [x,y,z]=exit,p={x,y,z};
    if(!playerNpcNav.stand(p)&&!playerNpcNav.wet(p))return false;
    if([player,...playerNpcs].some(a=>a!==m&&Math.abs(a.y-y)<1.55&&Math.hypot(a.x-x,a.z-z)<.68))return false;
    m.npcPortalCooldown=performance.now()+280;return true;
  }
});
const npcFetch=createNpcFetch({drops,stand:playerNpcNav.stand,
  see:(from,to)=>mobSight(from.x,from.y+.72,from.z,to.x,to.y,to.z),
  notice:showToast,
  hasSpace:d=>survival.slots.some(slot=>!slot||slot.id===d.id&&(slot.wear??0)===(d.wear??0)&&slot.count<stackLimit(d.id))
});
// Only timber with a physics record is eligible for a second cut.
function npcTimber(x,y,z){
  return timberAngles.has([x,y,z].join());
}
function npcMarkedTree(m,p){
  const area=m?.colony?.workArea;
  return !!area&&inWorkArea(area,p);
}
function npcToolCampTree(m,p,tools){
  const camp=dayClock.camp;
  return !!camp&&(tools==='tool-wood'&&m?.colony?.mode==='ore'||['wood','both'].includes(m?.colony?.mode))&&
    Math.hypot(m.x-p.x-.5,m.z-p.z-.5)<=10&&Math.hypot(p.x+.5-camp[0],p.z+.5-camp[2])>=6;
}
const npcAllowCampTree=(m,p,tools)=>npcMarkedTree(m,p)||npcToolCampTree(m,p,tools);
function legacyTimberEdge(group,area){
  let best=null,dist=Infinity;
  for(const k of timberGroupCells.get(group)??[]){
    const [x,y,z]=k.split(',').map(Number),d=Math.hypot(x+.5-area.x,z+.5-area.z);
    if(Math.abs(y+.5-area.y)<=5.5&&d<dist){best={x,y,z};dist=d;}
  }
  return dist<=area.radius+4?best:null;
}
function npcTimberWorkArea(m,p,cache){
  const area=m.colony?.workArea;
  if(inWorkArea(area,p))return true;
  if(Math.abs(p.y+.5-area.y)>8)return false;
  const group=timberGroups.get(npcCellKey(p));
  if(!group||Math.hypot(p.x+.5-area.x,p.z+.5-area.z)>area.radius+16)return false;
  if(cache?.has(group))return cache.get(group);
  const root=timberGroupRoots.get(group);
  const edge=root?null:timberGroupEdges.get(group)??legacyTimberEdge(group,area);
  const allowed=root?inWorkArea(area,root):!!edge&&Math.abs(edge.y+.5-area.y)<=5.5&&Math.hypot(edge.x+.5-area.x,edge.z+.5-area.z)<=area.radius+4;
  cache?.set(group,allowed);return allowed;
}
function npcTimberReady(m,p){
  if(!npcTimber(p.x,p.y,p.z))return true;
  const ownerJob=timberOwners.get(npcCellKey(p));
  const job=ownerJob?.owner.timberJob===ownerJob?ownerJob:null;
  const changing=timberChanges.some(q=>Math.abs(q.x-p.x)<=2&&Math.abs(q.y-p.y)<=2&&Math.abs(q.z-p.z)<=2);
  return !changing&&(!job||!job.pending&&worldTime>=job.settleUntil);
}
function npcTreePart(x,y,z){
  return npcTimber(x,y,z)||forestry.isManaged(x,y,z);
}
function npcCut(m,p,type,kind,tools){
  const {x,y,z}=p,cut=[x,y,z];
  const timber=kind==='wood'&&npcTimber(x,y,z),tree=kind==='wood'&&!timber;
  if(timber&&!npcTimberReady(m,p))return false;
  let fall=null;
  if(tree){
    const plan=forestry.planFell(x,y,z,type);
    if(!plan)return false;
    // Old saves can have a missing base from an earlier single-block cut.
    if(!plan.logs.some(v=>String(v)===String(plan.root)))plan.root=cut;
    fall=makeFall(plan,cut,type,m);
    if(fall&&(!landing(fall,treeObstacle)||fall.logs.some(([a,b,c])=>
      npcHomeContains(a,b,c,npcAllowCampTree(m,p,tools))||!canRoomCoreEdit(a,b,c,null))))return false;
    if(!fall&&world.getMeshType(x,y+1,z)===type)return false;
  }
  if(!setEditedBlock(x,y,z,null,type===FRACTURE_ORE?32:0))return false;
  if(fall){
    m.timberJob=fall.job={owner:m,pending:1,rows:new Map(),settleUntil:Infinity};
    launchFall(fall);
  }
  return true;
}
function npcNaturalResource(p,kind,m,tools){
  const {x,y,z}=p;
  if(kind==='wood'&&(m?.timberDeferred?.get(npcCellKey(p))??0)>worldTime)return null;
  if(mode!=='survival'||roomWorld||y<=WORLD_FLOOR||!validRoomCell(x,y,z)||!world.loaded(x,z)||
    (world.getEdit(x,y,z)!==undefined&&!(kind==='wood'&&npcTreePart(x,y,z)))||npcHomeContains(x,y,z,kind==='wood'&&(npcTimber(x,y,z)||npcAllowCampTree(m,p,tools)))||!canRoomCoreEdit(x,y,z,null))return null;
  const id=getBlock(x,y,z)?.type;
  if(isPuzzleBlock(id)||isChest(id)||isDoor(id)||isRepairBench(id)||isBed(id))return null;
  if(kind==='wood'&&id?.endsWith('_log')&&!npcTimber(x,y,z)&&world.getMeshType(x,y-1,z)===id)return null;
  return (kind==='wood'?id?.endsWith('_log'):miningOres.has(id)||m&&npcCanGatherBlock(id))?id:null;
}
function npcTimberWorkPose(p){
  const rotation=timberAngles.get(npcCellKey(p));
  return rotation?timberPose(rotation,p.x,p.y,p.z):null;
}
function npcTimberAim(m,p,pose){
  const eye=[m.x,m.y+1.23,m.z],local=timberLocal(pose,...eye);
  const center=[pose[12],pose[13],pose[14]];
  if(Math.hypot(center[0]-m.x,center[2]-m.z)>2.50||Math.abs(center[1]-eye[1])>2.35)return null;
  const clamp=v=>Math.max(-.48,Math.min(.48,v));
  const closest=local.map(clamp),points=[closest,[0,0,0]];
  for(let i=0;i<3;i++){
    if(Math.abs(local[i])<.40)continue;
    const onFace=closest.slice();onFace[i]=Math.sign(local[i])*.48;
    for(const u of [-.35,.35]){
      const a=onFace.slice(),b=onFace.slice();
      a[(i+1)%3]=u;b[(i+2)%3]=u;points.push(a,b);
      for(const v of [-.35,.35]){const c=a.slice();c[(i+2)%3]=v;points.push(c);}
    }
  }
  const neighbors=[];
  if(timberAngles.size>1){
    // Use the pose index instead of treating each tilted log's original cell as solid.
    const x0=Math.floor(Math.min(eye[0],center[0]))-3,x1=Math.floor(Math.max(eye[0],center[0]))+3;
    const y0=Math.floor(Math.min(eye[1],center[1]))-3,y1=Math.floor(Math.max(eye[1],center[1]))+3;
    const z0=Math.floor(Math.min(eye[2],center[2]))-3,z1=Math.floor(Math.max(eye[2],center[2]))+3;
    for(let cx=Math.floor(x0/16);cx<=Math.floor(x1/16);cx++)
      for(let cz=Math.floor(z0/16);cz<=Math.floor(z1/16);cz++)
        for(const [key,{x,y,z}] of timberChunks.get(cx+','+cz)??[]){
          if(x<x0||x>x1||y<y0||y>y1||z<z0||z>z1||x===p.x&&y===p.y&&z===p.z)continue;
          const r=timberAngles.get(key);if(r)neighbors.push(timberPose(r,x,y,z));
        }
  }
  for(const point of points){
    const hit=timberWorld(pose,...point),enter=timberLineEnter(pose,eye,hit);
    if(enter==null)continue;
    const tip=eye.map((v,i)=>v+(hit[i]-v)*enter);
    if(Math.hypot(tip[0]-m.x,tip[2]-m.z)>1.66||Math.hypot(tip[0]-m.x,tip[1]-eye[1],tip[2]-m.z)>2.04||tip[1]<m.y-.12)continue;
    if(!mobSight(...eye,...tip,p,false,true)||neighbors.some(other=>{const t=timberLineEnter(other,eye,tip);return t!==null&&t<.985;}))continue;
    return tip;
  }
  return null;
}
function npcWoodSight(m,p){
  const {x,y,z}=p,eyeY=m.y+1.23;
  const test=(a,b,c)=>mobSight(m.x,eyeY,m.z,x+a,y+b,z+c,p);
  if(test(.5,.5,.5))return true;
  const f=m.x<x+.5?.035:.965,g=m.z<z+.5?.035:.965;
  return (Math.abs(m.x-x-.5)>.5&&(test(f,.76,.25)||test(f,.76,.75)))||
    (Math.abs(m.z-z-.5)>.5&&(test(.25,.76,g)||test(.75,.76,g)))||(eyeY>y+1&&test(.5,.96,.5));
}
function npcHarvestSurroundings(p,wood,settled,actor){
  const {x,y,z}=p;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(let dy=-1;dy<=2;dy++){
    const a=x+dx,b=y+dy,c=z+dz;
    if(!world.loaded(a,c))return false;
    if(world.getEdit(a,b,c)===undefined)continue;
    const neighbor=getBlock(a,b,c);
    // A non-solid sapling can be safely adjacent to a timber cut. It is still
    // protected as a living block: this exception never edits or replaces it.
    if(neighbor&&!npcPassiveDecor(neighbor)&&!(wood&&(npcTreePart(a,b,c)||Object.hasOwn(FORESTRY_SAPLINGS,neighbor.type)||b<y&&(neighbor.type==='grass'||neighbor.type==='dirt')||npcMarkedTree(actor,p)&&!solidBlock(neighbor)))){
      // A settled timber block is already detached. Nearby edits are not a
      // blanket veto: only prevent removing actual support beneath a build.
      // Sight still rejects cutting through a wall and the target remains protected separately.
      if(!settled||dx===0&&dz===0&&dy>0&&solidBlock(neighbor)&&!saplingForLeaf(neighbor.type))return false;
    }
  }
  return true;
}
function npcCanHarvest(m,p,type,actor=m,probe=null){
  if(!actor||typeof actor!=='object')actor=m;
  const {x,y,z}=p;
  // Never plan to stand on the same log that will be removed.
  if(type.endsWith('_log')&&Math.floor(m.x)===x&&Math.floor(m.z)===z&&m.y>=y+.8)return false;
  const wood=type.endsWith('_log'),settled=wood&&npcTimber(x,y,z),pose=settled?npcTimberWorkPose(p):null;
  if(getBlock(x,y,z)?.type!==type||!pose&&(Math.hypot(x+.5-m.x,z+.5-m.z)>1.65||Math.abs(y-m.y)>1.1)||
    [...playerNpcs,player].some(a=>a!==m&&Math.floor(a.x)===x&&Math.floor(a.z)===z&&a.y>=y+.95&&a.y<y+2.3))return false;
  // Candidates in a single synchronous angle search share target surroundings.
  // Recheck on every later search and every real harvest action.
  if(probe){
    if(probe.clear===undefined)probe.clear=npcHarvestSurroundings(p,wood,settled,actor);
    if(!probe.clear)return false;
  }else if(!npcHarvestSurroundings(p,wood,settled,actor))return false;
  const hit=pose?npcTimberAim(m,p,pose):null;
  if(!(pose?hit:type.endsWith('_log')?npcWoodSight(m,p):mobSight(m.x,m.y+1.23,m.z,x+.5,y+.5,z+.5,p)))return false;
  if(actor===m)m.npcWoodHit=hit?{key:npcCellKey(p),hit}:null;
  if(!type.endsWith('_log')&&!miningOres.has(type)&&npcCanGatherBlock(type)){
    const top=getBlock(x,y+1,z)?.type;
    if(top==='sand'||top==='red_sand'||top==='gravel'||![
      [0,1,0],[0,-1,0],...axesNpc.map(([dx,dz])=>[dx,0,dz])
    ].every(([dx,dy,dz])=>!BLOCK_BY_ID.get(getBlock(x+dx,y+dy,z+dz)?.type)?.fluid))return false;
  }
  return !readCoreOwners().some(r=>Number.isFinite(r?.[0])&&Math.hypot(r[0]-x,r[2]-z)<20);
}
function npcWorkNotice(m,state){
  const en={stopped:'stopped gathering.',delivered:'brought back a resource.',left:'left the resource on the ground.',none:'found no reachable natural resource.'};
  const th={stopped:'หยุดหาทรัพยากร',delivered:'เอาทรัพยากรกลับมาแล้ว',left:'วางทรัพยากรไว้บนพื้น',none:'ไม่พบทรัพยากรธรรมชาติที่เดินถึงได้'};
  showToast('#'+m.id+' '+(portalThai()?th:en)[state]);
}
const npcWork=createNpcWork({drops,stand:playerNpcNav.stand,safe:playerNpcNav.saferStand,resource:npcNaturalResource,
  canMine:npcCanHarvest,notice:npcWorkNotice,point:npcFetch.dropPoint,timberReady:npcTimberReady,
  see:(m,p)=>mobSight(m.x,m.y+1,m.z,p.x,p.y+1,p.z),
  chopMore(m,p,type,cargo){
    if(!npcTimberReady(m,p)||!drops.isCourier(cargo,m)||cargo.id!==type||cargo.count>=stackLimit(type)||
      !npcTimber(p.x,p.y,p.z)||npcNaturalResource(p,'wood')!==type||!npcCanHarvest(m,p,type))return false;
    if(!setEditedBlock(p.x,p.y,p.z,null))return false;
    drops.addCourierItem(cargo,m,type);
    playRoomableBreak(p.x,p.y,p.z,type,null);saveWorld(false);saveDrops(true);
    return true;
  },
  harvest(m,p,type,kind){
    if(npcNaturalResource(p,kind)!==type||!npcCanHarvest(m,p,type))return null;
    const tool=kind==='wood'?'stone_axe':'stone_pickaxe',id=miningRule(inventoryBlock(type),tool).drop;
    const place={x:m.x,y:m.y+.22,z:m.z,delay:0};
    const loot={id,count:1};
    if(!id||!drops.canSpawn(loot,place)||!npcCut(m,p,type,kind))return null;
    const d=drops.spawn(loot,place);
    if(d&&kind==='wood'){
      d.grounded=true;
      drops.liftForCourier(d,m);
    }
    playRoomableBreak(p.x,p.y,p.z,type,null);saveWorld(false);saveDrops(true);
    return d;
  }
});
const npcAngle=a=>Math.atan2(Math.sin(a),Math.cos(a));
function npcFacing(m,dt,leader){
  const yaw=m.bodyYaw??m.yaw;
  const angle=(a,b,rate)=>a+Math.max(-rate*dt,Math.min(rate*dt,npcAngle(b-a)));
  const grounded=m.motion==='idle'&&!m.segment;
  const working=m.colonyTask?.begin!=null||!!m.colonyTool||m.workJob?.begin!=null||m.colonyTask?.kind==='craft'||m.colonyTask?.openAt!=null;
  if(!grounded||working){
    m.bodyYaw=npcAngle(angle(yaw,m.yaw,m.motion==='run'?5.8:4.5));
    m.headYaw=angle(m.headYaw??0,Math.max(-.65,Math.min(.65,npcAngle(m.yaw-m.bodyYaw))),6);
    m.headPitch+=(0-(m.headPitch??0))*Math.min(1,dt*6);
    m.hadMotion=true;return;
  }
  if(m.hadMotion||worldTime>=(m.lookAfter??0)){
    m.hadMotion=false;
    const i=m.lookCount=(m.lookCount??-1)+1;
    const sweep=[-.72,.9,-.35,.62,-.94,.22][(i+m.id)%6];
    const noticeLeader=i%5===4&&Math.hypot(m.x-leader.x,m.z-leader.z)<6&&Math.abs(m.y-leader.y)<2;
    const look=npcAngle(Math.atan2(leader.x-m.x,m.z-leader.z)-yaw);
    m.lookYaw=noticeLeader&&Math.abs(look)<1.3?look:sweep;
    m.lookPitch=[-.19,.11,.02,.16][(i+m.id)%4];
    m.lookAfter=worldTime+1.2+((i*7+m.id)%7)*.15+(i%3)*.24;
  }
  const shift=(m.lookCount??0)%3===2?(m.lookYaw??0)*.33:0;
  m.bodyYaw=npcAngle(yaw+shift*Math.min(1,dt*.8));
  m.headYaw=angle(m.headYaw??0,m.lookYaw??0,2.8);
  m.headPitch=(m.headPitch??0)+((m.lookPitch??0)-(m.headPitch??0))*Math.min(1,dt*3.8);
}
function npcHazards(m,dt){
  if(mode!=='survival')return;
  const x=Math.floor(m.x),y=Math.floor(m.y+.01),z=Math.floor(m.z);
  if(m.y<WORLD_FLOOR-3){npcHurt(m,20,'void');return;}
  const lava=lavaAt(m.x,m.y+.12,m.z)||lavaAt(m.x,m.y+.85,m.z);
  const c=getBlock(x,y,z)?.type,below=getBlock(x,y-1,z)?.type;
  if(lava||c==='cactus'||below==='cactus'||below==='magma_block'){
    if(worldTime>=(m.hazardAt??0)){m.hazardAt=worldTime+.65;npcHurt(m,lava?5:2,lava?'lava':below==='magma_block'?'magma':'cactus');}
  }
  if(ambientWaterAt(m.x,m.y+1.55,m.z)){
    m.breath=(m.breath??12)-dt;
    if(m.breath<=0&&worldTime>=(m.hazardAt??0)){m.hazardAt=worldTime+1;npcHurt(m,2,'drowned');}
  }else m.breath=12;
}
let npcStockpiles=[],legacyGroundZones=[];
const npcCellKey=p=>[p.x,p.y,p.z].join(',');
function npcWorkReach(p){
  const {x,y,z}=p;
  const out=[];
  for(const [dx,dz] of axesNpc)for(const dy of [0,-1,1]){
    const q={x:x+.5+dx,y:y+dy+.001,z:z+.5+dz};
    if(playerNpcNav.saferStand(q)&&mobSight(q.x,q.y+1.05,q.z,x+.5,y+.45,z+.5,p))out.push(q);
  }
  return out;
}
function npcStockAt(p){
  if(!world.loaded(p.x,p.z)||!isChest(world.getMeshType(p.x,p.y,p.z)))return null;
  const members=chestMembers(p.x,p.y,p.z,world.getMeshType),keys=members.map(x=>x.join(','));
  if(!members.length||members.some(([x,y,z])=>{const b=getBlock(x,y+1,z);return b&&solidBlock(b)&&!isChest(b.type);}))return null;
  const row=npcStockpiles.find(r=>keys.includes(npcCellKey(r)));
  return row?{row,members,keys}:null;
}
const npcGoalDelivered=m=>m.colony?.deliveryGoal?survival.npcDelivered(m.id,m.colony.deliveryGoal.version):0;
function npcPutStock(m,p,index){
  const stock=npcStockAt(p);if(!stock)return 0;
  const c=npcColony(m);
  const n=survival.npcChestPut(m.id,c.bag,index,stock.keys,(rows,s)=>acceptsStock(stock.row.filter,s.id,rows),c.bag[index]&&npcCargoFilter(m,false)(c.bag[index])?c.deliveryGoal:null);
  if(n){
    const now=performance.now();
    let opened=false;
    for(const [x,y,z] of stock.members){
      const key=chestLidKey(x,y,z,null),old=chestLids.get(key),above=getBlock(x,y+1,z);
      if(activeChestLids.includes(key)||old?.observed||above&&solidBlock(above))continue;
      const id=world.getMeshType(x,y,z);
      chestLids.set(key,{...retargetChestLid(old,true,now),x,y,z,id,vessel:null,npcUntil:now+850});
      opened=true;
    }
    if(opened&&Math.hypot(m.x-player.x,m.z-player.z)<18)foley.play('chest_open','chest',.55);
    saveNpcRoster();
  }
  return n;
}
function npcChestSpace(stock,s,contents=survival.chestSlots(stock.keys)){
  return !!s&&acceptsStock(stock.row.filter,s.id,contents)&&contents.some(o=>!o||o.id===s.id&&(o.wear??0)===(s.wear??0)&&o.count<stackLimit(s.id));
}
function npcClaimedStock(stock,m,now){
  return playerNpcs.some(a=>{
    const t=a.colonyTask;
    return a!==m&&!a.colony?.respawn&&!a.wait&&(t?.kind==='haul'||t?.kind==='clear-stock'||t?.kind==='take-supply')&&t.until>now&&stock.keys.includes(npcCellKey(t.destination));
  });
}
function npcStockQueueAhead(stock,m,now,contents){
  const ticket=m.colony?.haulTurn??Infinity;
  return playerNpcs.some(a=>{
    const c=a.colony,turn=c?.haulTurn;
    if(a===m||!turn||turn>ticket||turn===ticket&&a.id>m.id||!c.haulPending||c.mode==='off'||c.deliveryGoal&&npcGoalDelivered(a)>=c.deliveryGoal.count||
      c.respawn||c.returning||a.wait||a.restorePending||a.colonyTask||a.portalTrail?.length||a.goJob||a.fetchJob||a.workJob||
      !world.loaded(Math.floor(a.x),Math.floor(a.z))||Math.hypot(stock.row.x-a.x,stock.row.z-a.z)>72||
      a.colonyAvoid?.get(npcCellKey(stock.row))>now)return false;
    const allow=npcCargoFilter(a);
    return c.bag.some(s=>s&&allow(s)&&npcChestSpace(stock,s,contents));
  });
}
function npcStorageStatus(m){
  if(m.wait||m.colony?.returning||m.goJob||m.fetchJob||m.workJob||m.portalTrail?.length)return null;
  if(m.colonyTask?.kind==='clear-stock')return {reason:'clearing'};
  if(m.colonyIntent!=='storage-busy'&&m.colonyIntent!=='no-stock')return null;
  if(!npcStockpiles.length)return {reason:'unassigned'};
  const allow=npcCargoFilter(m),cargo=m.colony.bag.filter(s=>s&&allow(s));
  let nearby=false,accepting=false,space=false,queued=false,accessible=false;
  const seen=new Set(),now=worldTime;
  for(const p of npcStockpiles){
    if(Math.hypot(p.x-m.x,p.z-m.z)>72)continue;
    const stock=npcStockAt(p);
    if(!stock||seen.has(stock.keys[0]))continue;
    seen.add(stock.keys[0]);nearby=true;
    const contents=survival.chestSlots(stock.keys);
    if(!cargo.some(s=>acceptsStock(stock.row.filter,s.id,contents)))continue;
    accepting=true;
    if(!cargo.some(s=>npcChestSpace(stock,s,contents)))continue;
    space=true;
    if(m.colonyAvoid?.get(npcCellKey(p))>now)continue;
    if(npcClaimedStock(stock,m,now)||npcStockQueueAhead(stock,m,now,contents)){queued=true;continue;}
    if(stock.members.some(([x,y,z])=>npcWorkReach({x,y,z}).length))accessible=true;
  }
  let reason;
  if(!nearby)reason='unavailable';
  else if(!cargo.length)reason='retry';
  else if(!accepting)reason='filter';
  else if(!space)reason='full';
  else if(accessible)reason='retry';
  else reason=queued?'queue':'access';
  return {reason,cargo:cargo.reduce((total,s)=>total+s.count,0)};
}
const npcHaulPointKey=q=>[q.x,q.y,q.z].join(',');
function npcHaulStandOptions(m,stock,blocked){
  const choices=[];
  for(const [x,y,z] of stock.members)for(const q of npcWorkReach({x,y,z})){
    if(blocked?.has(npcHaulPointKey(q)))continue;
    const occupied=playerNpcs.some(a=>a!==m&&!a.colony?.respawn&&!a.restorePending&&Math.abs(a.y-q.y)<.65&&Math.hypot(a.x-q.x,a.z-q.z)<.78);
    const score=(occupied?8:0)+Math.hypot(q.x-m.x,q.z-m.z)+Math.abs(q.y-m.y)*1.4;
    choices.push({q,score});
  }
  return choices;
}
function npcCanContinueHaul(m,t){
  const stock=npcStockAt(t.destination),s=npcColony(m).bag[t.index];
  return !!stock&&s?.id===t.id&&npcChestSpace(stock,s);
}
function npcClearStockPoint(m,t){
  const stock=npcStockAt(t.destination);if(!stock)return null;
  const x=Math.floor(m.x),z=Math.floor(m.z),y=Math.round(m.y)+.001,others=[player,...playerNpcs].filter(a=>a!==m&&!a.colony?.respawn&&!a.restorePending);
  const positions=[];
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
    if(!dx&&!dz||Math.abs(dx)+Math.abs(dz)>3)continue;
    const p={x:x+.5+dx,y,z:z+.5+dz};
    const distance=Math.hypot(p.x-m.x,p.z-m.z);
    if(distance<1.35||distance>2.7||stock.members.some(([x,,z])=>Math.hypot(p.x-x-.5,p.z-z-.5)<1.8))continue;
    if(others.some(a=>[a,a.colonyTask?.q].some(q=>q&&Math.abs(q.y-y)<.9&&Math.hypot(q.x-p.x,q.z-p.z)<.9)))continue;
    positions.push({p,score:distance});
  }
  positions.sort((a,b)=>a.score-b.score);
  return positions.find(({p})=>playerNpcNav.saferStand(p)&&playerNpcNav.canWalkLevel(m,p))?.p??null;
}
function npcRepairPair(p){
  if(!world.loaded(p.x,p.z))return null;
  const id=world.getMeshType(p.x,p.y,p.z);
  if(!isRepairBench(id))return null;
  const pair=repairBenchPair(p.x,p.y,p.z,id,world.getMeshType);
  if(!pair.partner||!world.loaded(pair.partner[0],pair.partner[2]))return null;
  const [x,y,z]=pair.anchor;
  return {anchor:{x,y,z},id};
}
const npcToolCampTable=(m,id,x,z)=>id==='crafting_table'&&m.colony?.mode==='ore'&&!!dayClock.camp&&Math.hypot(x+.5-dayClock.camp[0],z+.5-dayClock.camp[2])>=6;
function npcStationSite(m,id,stand=m){
  const y=Math.round(stand.y),x=Math.floor(stand.x),z=Math.floor(stand.z);
  const free=(a,b,d)=>{
    const base=getBlock(a,b-1,d),def=BLOCK_BY_ID.get(base?.type);
    return world.loaded(a,d)&&validRoomCell(a,b,d)&&!npcHomeContains(a,b,d,npcToolCampTable(m,id,a,d))&&canRoomCoreEdit(a,b,d,id)&&
      !getBlock(a,b,d)&&!getBlock(a,b+1,d)&&solidBlock(base)&&!def?.partial&&!def?.fluid&&
      !ambientWaterAt(a+.5,b+.15,d+.5)&&Math.hypot(stand.x-a-.5,stand.z-d-.5)>.99&&
      ![player,...playerNpcs].some(o=>o!==m&&Math.abs(o.y-b)<1.5&&Math.hypot(o.x-a-.5,o.z-d-.5)<.95);
  };
  for(const [dx,dz] of [[2,0],[-2,0],[0,2],[0,-2],[2,1],[-2,1],[1,-2],[-1,-2],[1,1],[-1,1],[1,-1],[-1,-1]]){
    const a=x+dx,b=z+dz;if(!free(a,y,b))continue;
    if(!npcWorkReach({x:a,y,z:b}).length||!mobSight(stand.x,stand.y+1.05,stand.z,a+.5,y+.5,b+.5,{x:a,y,z:b}))continue;
    const rows=id===REPAIR_BENCH?
      [0,Math.PI/2,Math.PI,3*Math.PI/2].map(turn=>repairBenchPlacement(a,y,b,m.yaw+turn,free)).find(Boolean):
      [[a,y,b,orientedStation(id,m.yaw)]];
    if(rows?.every(([i,j,k,type])=>type&&free(i,j,k)&&canRoomCoreEdit(i,j,k,type)))return rows;
  }
  return null;
}
function npcFindStationStand(m,id){
  const x=Math.floor(m.x),y=Math.round(m.y),z=Math.floor(m.z);
  for(let r=1;r<=4;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
    for(const dy of [0,1,-1]){
      const q={x:x+dx+.5,y:y+dy+.001,z:z+dz+.5};
      if(!world.loaded(x+dx,z+dz)||!playerNpcNav.saferStand(q)||npcHomeContains(x+dx,y+dy,z+dz,npcToolCampTable(m,id,x+dx,z+dz)))continue;
      if(!mobSight(m.x,m.y+1.1,m.z,q.x,q.y+1.1,q.z,{x:x+dx,y:y+dy+1,z:z+dz}))continue;
      if(npcStationSite(m,id,q))return q;
    }
  }
  return null;
}
const digMaterials=new Set(['grass','dirt','podzol','stone','cobble','granite','andesite','diorite','deepslate','iron_ore','coal_ore',FRACTURE_ORE]);
function npcMineSafe({x,y,z},type){
  if(!digMaterials.has(type)||world.getMeshType(x,y,z)!==type||world.getEdit(x,y,z)!==undefined||
    y<=WORLD_FLOOR+1||!world.loaded(x,z)||npcHomeContains(x,y,z)||!canRoomCoreEdit(x,y,z,null))return false;
  for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]){
    const id=world.getMeshType(x+dx,y+dy,z+dz);
    if(id==='water'||id==='lava'||BLOCK_BY_ID.get(id)?.fluid||dy===1&&(id==='sand'||id==='gravel'||id==='red_sand'))return false;
  }
  return true;
}
const colonyAI=createNpcColony({
  requestSurvey:q=>holdPortalCell(q.cx*16+8,q.cz*16+8,performance.now()+1400),
  woodAt:(x,y,z)=>world.loaded(x,z)&&world.getMeshType(x,y,z)?.endsWith('_log'),
  surveyY:(x,z)=>1+world.getTop(x,z,id=>!!id&&!id.endsWith('_log')&&!id.endsWith('_leaves')&&npcStructural({type:id})),
  mineSafe:npcMineSafe,
  minePlan({x,z,y},m,accept,canTarget=()=>true){
    const top=y-1;
    if(npcHomeContains(x,top,z))return null;
    for(let h=1;h<=16&&top-h>WORLD_FLOOR+1;h++){
      const p={x,y:top-h,z},id=world.getMeshType(x,p.y,z);
      if(!digMaterials.has(id)||!canTarget(p)||!npcMineSafe(p,id)||!accept(id))continue;
      for(const [dx,dz] of axesNpc)for(const dy of [0,1,-1]){
        const q={x:x+dx+.5,y:p.y+dy+.001,z:z+dz+.5};
        if(playerNpcNav.saferStand(q)&&npcCanHarvest(q,p,id,m))return [{p,q,type:id}];
      }
      const steps=mineSteps(p,top,world.getMeshType,playerNpcNav.saferStand,
        (a,b,c,floor)=>world.loaded(a,c)&&(floor?digMaterials.has(world.getMeshType(a,b,c)):canTarget({x:a,y:b,z:c})&&npcMineSafe({x:a,y:b,z:c},world.getMeshType(a,b,c))));
      if(steps)return steps;
    }
    return null;
  },
  findStationStand:npcFindStationStand,
  repairExists(m){return world.repairBenchPartsNear(m.x,m.y,m.z).some(p=>npcRepairPair(p));},
  repair(m,now){
    let best=null,score=Infinity;
    for(const p of world.repairBenchPartsNear(m.x,m.y,m.z)){
      const pair=npcRepairPair(p);if(!pair)continue;
      const key=npcCellKey(pair.anchor);
      if(m.colonyAvoid?.get(key)>now||playerNpcs.some(a=>a!==m&&!a.wait&&!a.colony?.respawn&&a.colonyTask?.kind==='repair'&&a.colonyTask.until>now&&key===npcCellKey(a.colonyTask.destination)))continue;
      for(const q of npcWorkReach(p)){
        const d=Math.hypot(m.x-q.x,m.z-q.z)+Math.abs(m.y-q.y)*1.4;
        if(d<score){score=d;best={p,q,...pair};}
      }
    }
    return best;
  },
  validRepair(bench){
    const live=npcRepairPair(bench.p);
    return !!live&&live.id===bench.id&&npcCellKey(live.anchor)===npcCellKey(bench.anchor);
  },
  repaired(){foley.play('place','iron_block',.24);},
  stand:playerNpcNav.stand,safe:playerNpcNav.saferStand,save:saveNpcRoster,
  surveyReady:q=>world.loaded(q.cx*16,q.cz*16),
  furnaceExists:m=>world.repairBenchPartsNear(m.x,m.y,m.z,'furnace').some(p=>world.loaded(p.x,p.z)),
  validFurnace:p=>world.loaded(p.x,p.z)&&stationItem(world.getMeshType(p.x,p.y,p.z))==='furnace'&&!furnaces.hasContents(npcCellKey(p)),
  furnace(m){
    let best=null,d=Infinity;
    for(const p of world.repairBenchPartsNear(m.x,m.y,m.z,'furnace')){
      if(!world.loaded(p.x,p.z)||furnaces.hasContents(npcCellKey(p))||playerNpcs.some(a=>a!==m&&!a.wait&&!a.colony?.respawn&&a.colonyTask?.kind==='smelt'&&npcCellKey(a.colonyTask.p)===npcCellKey(p)))continue;
      for(const q of npcWorkReach(p)){
        const len=Math.hypot(m.x-q.x,m.z-q.z)+Math.abs(m.y-q.y)*1.4;
        if(len<d){d=len;best={p,q};}
      }
    }
    return best;
  },
  packTable(m,t){
    const p=t.table?.p;
    if(!p||portableTables.get(npcCellKey(p))!==m||!this.validTable(p))return;
    portableTables.delete(npcCellKey(p));
    const {x,y,z}=p,id=world.getMeshType(x,y,z);
    const bag=bagAdd(npcColony(m).bag,{id:'crafting_table',count:1});
    if(!bag||getBlock(x,y+1,z)||!setEditedBlock(x,y,z,null))return;
    if(!this.storeBag(m,bag)){setEditedBlock(x,y,z,id);return;}
    playRoomableBreak(x,y,z,id,null);saveWorld(false);
  },
  placeStation(m,id,portable=false){
    if(!['crafting_table','furnace',REPAIR_BENCH].includes(id)||roomWorld||mode!=='survival')return false;
    const c=npcColony(m),index=c.bag.findIndex(s=>s?.id===id);if(index<0)return false;
    const rows=npcStationSite(m,id);
    if(!rows)return false;
    const changed=[];
    for(const row of rows){if(!setEditedBlock(...row))break;changed.push(row);}
    const bag=c.bag.map(s=>s?{...s}:null);if(--bag[index].count===0)bag[index]=null;
    if(changed.length===rows.length&&survival.commitNpcPacks(m.id,bag)){
      c.bag=bag;saveNpcRoster();saveWorld(false);foley.play('place',id,.24);
      if(portable&&id==='crafting_table'){
        const [x,y,z]=rows[0],p={x,y,z};
        portableTables.set(npcCellKey(p),m);
        return {p,q:{x:m.x,y:m.y,z:m.z}};
      }
      return true;
    }
    for(const [i,j,k] of changed)setEditedBlock(i,j,k,null);
    return false;
  },
  goalDelivered:npcGoalDelivered,
  nextHaulTurn:()=>1+playerNpcs.reduce((max,m)=>Math.max(max,m.colony?.haulTurn??0),0),
  looseValid:drops.workerEligible,
  looseFind(m,now,onlyHere){
    if(!drops.items.length||!playerNpcNav.saferStand(m))return null;
    const bag=m.colony.bag,area=m.colony.workArea,range=onlyHere?1.38:5;
    const candidates=[];
    for(const d of drops.items){
      const dist=Math.hypot(d.x-m.x,d.z-m.z);
      if(dist>range||Math.abs(d.y-m.y)>(onlyHere?.82:2.2)||!drops.workerEligible(d)||!inWorkArea(area,{x:Math.floor(d.x),y:Math.floor(d.y),z:Math.floor(d.z)})||(m.looseAvoid?.get(d)??0)>now)continue;
      if(!bag.some(s=>!s||s.id===d.id&&(s.wear??0)===(d.wear??0)&&s.count<stackLimit(s.id)))continue;
      if(drops.workerReach(d,m))return {drop:d,q:{x:m.x,y:m.y,z:m.z}};
      if(!onlyHere)candidates.push({d,dist});
    }
    if(onlyHere)return null;
    candidates.sort((a,b)=>a.dist-b.dist);
    for(const {d} of candidates.slice(0,8)){
      const x=Math.floor(d.x),y=Math.floor(d.y+.08),z=Math.floor(d.z);
      const stands=[];
      for(const [dx,dz] of [[0,0],...axesNpc])for(const h of [0,-1,1]){
        const q={x:x+dx+.5,y:y+h+.001,z:z+dz+.5};
        if(playerNpcNav.saferStand(q)&&drops.workerReach(d,q))stands.push(q);
      }
      if(stands.length){
        const sorted=stands.map(q=>({q,score:Math.hypot(q.x-m.x,q.y-m.y,q.z-m.z)+(playerNpcNav.canWalkLevel(m,q)?0:2)})).sort((a,b)=>a.score-b.score).map(r=>r.q);
        return {drop:d,q:sorted[0],alternates:sorted.slice(1,4)};
      }
    }
    return null;
  },
  looseTake(m,d){
    if(!playerNpcNav.saferStand(m))return 0;
    const c=npcColony(m);
    const moved=drops.takeForWorker(d,m,s=>{
      const cap=stackLimit(s.id),space=c.bag.reduce((n,item)=>n+(!item?cap:item.id===s.id&&(item.wear??0)===(s.wear??0)?cap-item.count:0),0);
      const n=Math.min(s.count,space),bag=n&&bagAdd(c.bag,{...s,count:n});
      if(!bag||!survival.commitNpcPacks(m.id,bag))return 0;
      c.bag=bag;
      if(!toolLife(s.id)){
        const picked=new Set((c.extraLoot??[]).filter(id=>bag.some(row=>row?.id===id)));picked.add(s.id);c.extraLoot=[...picked].slice(-36);
      }
      return n;
    });
    if(moved){saveDrops();saveNpcRoster();if(Math.hypot(m.x-player.x,m.z-player.z)<14)foley.play('pickup',d.id,.42);}
    return moved;
  },
  storeBag(m,bag){if(!survival.commitNpcPacks(m.id,bag))return false;npcColony(m).bag=bag;saveNpcRoster();return true;},
  harvestClaimed(m,p){
    const job=timberOwners.get(npcCellKey(p)),owner=job?.owner;
    if(owner&&owner!==m&&owner.timberJob===job&&!owner.wait&&!owner.colony?.respawn)return true;
    return playerNpcs.some(a=>a!==m&&!a.wait&&!a.colony?.respawn&&a.colonyTask?.kind==='harvest'&&
      a.colonyTask.until>worldTime&&npcCellKey(a.colonyTask.p)===npcCellKey(p));
  },
  resource(p,kind,m,tools){
    if(kind!=='stone')return npcNaturalResource(p,kind,m,tools);
    return p.y>WORLD_FLOOR&&world.loaded(p.x,p.z)&&world.getEdit(p.x,p.y,p.z)===undefined&&!npcHomeContains(p.x,p.y,p.z)&&
      canRoomCoreEdit(p.x,p.y,p.z,null)&&['stone','cobble'].includes(getBlock(p.x,p.y,p.z)?.type)?getBlock(p.x,p.y,p.z).type:null;
  },
  surveyIssue(p,kind,m){
    const {x,y,z}=p,id=world.getMeshType(x,y,z);
    if(kind!=='wood'||!id?.endsWith('_log'))return null;
    if(world.getEdit(x,y,z)!==undefined&&!npcTreePart(x,y,z))return 'placed-wood';
    if(npcHomeContains(x,y,z,npcTimber(x,y,z)||npcAllowCampTree(m,p))||!canRoomCoreEdit(x,y,z,null))return 'protected-wood';
    return 'wood-blocked';
  },
  adoptTimber(m,p,tools){
    if(m.timberJob||!npcTimber(p.x,p.y,p.z))return null;
    const k=npcCellKey(p);let id=timberGroups.get(k);
    if(!id){
      // A pre-upgrade save has poses but no tree ID. Reunite only a connected
      // fallen pile of this species, never standing or player-placed logs.
      id=newTimberGroup();const type=world.getMeshType(p.x,p.y,p.z),queue=[p];setTimberGroup(k,id);
      for(let i=0;i<queue.length&&queue.length<96;i++){
        const {x,y,z}=queue[i];
        for(const [a,b,c] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
          const n={x:x+a,y:y+b,z:z+c},key=npcCellKey(n);
          if(queue.length>=96||timberGroups.has(key)||!timberAngles.has(key)||world.getMeshType(n.x,n.y,n.z)!==type)continue;
          setTimberGroup(key,id);queue.push(n);
        }
      }
    }
    const rowMap=new Map(),areaCache=new Map(),job={owner:m,id,rows:rowMap,pending:0,settleUntil:worldTime,tools};
    for(const key of timberGroupCells.get(id)??[]){
      if(!timberAngles.has(key))continue;
      const [x,y,z]=key.split(',').map(Number),row={x,y,z},claimed=timberOwners.get(key);
      if(claimed&&claimed.owner!==m&&claimed.owner.timberJob===claimed&&!claimed.owner.wait)continue;
      if(!npcTimberWorkArea(m,row,areaCache)||npcHomeContains(x,y,z,true)||!canRoomCoreEdit(x,y,z,null))continue;
      rowMap.set(key,row);timberOwners.set(key,job);timberCanopyChecks.add(key);
    }
    if(!rowMap.has(k))return null;
    const area=m.colony?.workArea;
    if(area&&!timberGroupRoots.has(id)&&!timberGroupEdges.has(id)){
      const edge=legacyTimberEdge(id,area);if(edge)timberGroupEdges.set(id,edge);
    }
    m.timberJob=job;queueSave(false);return job;
  },
  timberRevision:()=>timberRevision,
  timberInArea:npcTimberWorkArea,
  nearbyTimber(m){
    const area=m.colony?.workArea,center=area??m,r=area?area.radius+16:12,rows=[],areaCache=new Map();
    const score=p=>Math.hypot(p.x+.5-m.x,1.45*(p.y-m.y),p.z+.5-m.z);
    for(let cx=Math.floor((center.x-r)/16);cx<=Math.floor((center.x+r)/16);cx++)
      for(let cz=Math.floor((center.z-r)/16);cz<=Math.floor((center.z+r)/16);cz++)
        for(const [key,p] of timberChunks.get(cx+','+cz)??[]){
          if(Math.hypot(p.x+.5-center.x,p.z+.5-center.z)>r||!world.loaded(p.x,p.z))continue;
          if(!npcTimberWorkArea(m,p,areaCache))continue;
          const dy=p.y-center.y;
          if(dy>3&&dy<14&&saplingForLeaf(world.getMeshType(p.x,p.y-1,p.z)))timberCanopyChecks.add(key);
          if(dy>=-6&&dy<=10)rows.push({p,score:score(p)});
        }
    return rows.sort((a,b)=>a.score-b.score).map(row=>row.p);
  },
  timberPoint:p=>{const a=npcTimberWorkPose(p);return a?{x:a[12],y:a[13],z:a[14]}:null;},
  faceHarvest(m,p){
    const hit=m.npcWoodHit;if(hit?.key!==npcCellKey(p))return false;
    m.yaw=Math.atan2(hit.hit[0]-m.x,m.z-hit.hit[2]);return true;
  },
  canHarvest:npcCanHarvest,
  harvestProbe:(p,type,actor)=>{const probe={};return q=>npcCanHarvest(q,p,type,actor,probe);},timberReady:npcTimberReady,
  deferTimber(m,job,now){
    m.timberDeferred??=new Map();
    for(const [k,until] of m.timberDeferred)if(until<=now)m.timberDeferred.delete(k);
    for(const k of job.rows.keys()){
      if(timberOwners.get(k)===job)timberOwners.delete(k);
      m.timberDeferred.set(k,now+14);
    }
  },
  breakBlock(m,p,type,kind,tools){
    if(!npcCanHarvest(m,p,type)||!npcCut(m,p,type,kind,tools))return false;
    playRoomableBreak(p.x,p.y,p.z,type,null);saveWorld(false);return true;
  },
  table(m){
    const nearest=world.craftingTablesNear(m.x,m.y,m.z).filter(p=>world.loaded(p.x,p.z)&&Math.hypot(m.x-p.x,m.z-p.z)<14&&Math.abs(m.y-p.y)<5)
      .sort((a,b)=>Math.hypot(m.x-a.x,m.z-a.z)-Math.hypot(m.x-b.x,m.z-b.z));
    for(const p of nearest){if(portableTables.has(npcCellKey(p)))continue;const q=npcWorkReach(p)[0];if(q)return {p,q};}return null;
  },
  validTable:p=>world.loaded(p.x,p.z)&&stationItem(world.getMeshType(p.x,p.y,p.z))==='crafting_table',
  stockCount:()=>npcStockpiles.some(p=>npcStockAt(p))?npcStockpiles.length:0,stock:npcStockAt,put:npcPutStock,canHaul:npcCanContinueHaul,clearStockPoint:npcClearStockPoint,
  walkClear:playerNpcNav.canWalkLevel,
  elevatedWoodRoute:(m,q)=>playerNpcNav.woodRoute(m,q,player),
  nextHaulSlot(m,t,allow){
    const s=npcStockAt(t.destination),c=m.colony;if(!s||!c)return null;
    if(c.deliveryGoal&&npcGoalDelivered(m)>=c.deliveryGoal.count)return null;
    const rows=survival.chestSlots(s.keys);
    const index=c.bag.findIndex(item=>item&&allow(item)&&npcChestSpace(s,item,rows));
    return index<0?null:{index,id:c.bag[index].id};
  },
  alternateHaulApproach(m,t){
    const stock=npcStockAt(t.destination);if(!stock)return null;
    const options=npcHaulStandOptions(m,stock,t.failedApproaches);
    return options.reduce((best,p)=>!best||p.score<best.score?p:best,null)?.q??null;
  },
  haulApproachValid(m,t){
    const stock=npcStockAt(t.destination);
    return !!stock&&stock.members.some(([x,y,z])=>npcWorkReach({x,y,z}).some(q=>npcHaulPointKey(q)===npcHaulPointKey(t.q)&&
      mobSight(m.x,m.y+1.05,m.z,x+.5,y+.45,z+.5,{x,y,z})));
  },
  supply(m,kind,count,now){
    let best=null,score=Infinity;
    const supportedPlank=isPlank;
    for(const p of npcStockpiles){
      if(Math.hypot(p.x-m.x,p.z-m.z)>24||(m.colonyAvoid?.get(npcCellKey(p))??0)>now)continue;
      const stock=npcStockAt(p);
      if(!stock||npcClaimedStock(stock,m,now))continue;
      const rows=survival.chestSlots(stock.keys);
      const candidates=rows.flatMap((s,index)=>{
        if(!s||!acceptsStock(stock.row.filter,s.id,rows))return [];
        const direct=kind==='stick'?s.id==='stick':supportedPlank(s.id);
        const log=kind==='wood'&&s.id.endsWith('_log')&&supportedPlank(s.id.replace(/_log$/,'_planks'));
        if(!direct&&!log)return [];
        const amount=Math.min(s.count,direct?count:Math.ceil(count/4));
        return bagAdd(m.colony.bag,{id:s.id,count:1})?[{index,id:s.id,amount,direct}]:[];
      });
      candidates.sort((a,b)=>Number(b.direct)-Number(a.direct));
      if(!candidates.length)continue;
      for(const {q,score:distance} of npcHaulStandOptions(m,stock)){
        const rating=distance+(candidates[0].direct?0:3);
        if(rating<score){best={destination:p,q,...candidates[0]};score=rating;}
      }
    }
    return best;
  },
  takeSupply(m,t,now){
    const stock=npcStockAt(t.destination);
    if(!stock||npcClaimedStock(stock,m,now)||!stock.members.some(([x,y,z])=>
      npcWorkReach({x,y,z}).some(q=>npcHaulPointKey(q)===npcHaulPointKey(t.q))&&
      mobSight(m.x,m.y+1.05,m.z,x+.5,y+.45,z+.5,{x,y,z})))return 0;
    const rows=survival.chestSlots(stock.keys);
    if(!acceptsStock(stock.row.filter,t.id,rows))return 0;
    return survival.npcChestTake(m.id,m.colony.bag,stock.keys,t.index,t.id,t.amount);
  },
  haul(m,allow,now){
    let best=null,score=Infinity,bestRank=-1;const bag=npcColony(m).bag;
    for(const p of npcStockpiles){
      if(m.colonyAvoid?.get(npcCellKey(p))>now||Math.hypot(p.x-m.x,p.z-m.z)>72)continue;
      const stock=npcStockAt(p);if(!stock)continue;
      const rank=stockPriorityRank(stock.row.priority);
      if(rank<bestRank||npcClaimedStock(stock,m,now))continue;
      const contents=survival.chestSlots(stock.keys);
      const index=bag.findIndex(s=>s&&allow(s)&&npcChestSpace(stock,s,contents));
      if(index<0||npcStockQueueAhead(stock,m,now,contents))continue;
      for(const {q,score:standScore} of npcHaulStandOptions(m,stock)){
        const d=standScore+(p.filter==='all'?8:p.filter==='wood'?3:0);
        if(rank>bestRank||d<score){best={destination:p,index,q,id:bag[index].id};score=d;bestRank=rank;}
      }
    }
    return best;
  }
});
function npcOpenDestination(kind,id,filter,priority){
  const m=playerNpcs.find(a=>a.id===id&&a.role==='helper');
  if(!m||mode!=='survival'||m.colony?.respawn)return false;
  npcGoAim={actor:m,kind,filter,priority,end:worldTime+20,point:null};
  return true;
}
function npcSetDestination(m,kind,hit,filter,priority){
  if(!hit||hit.portal||hit.platform||!world.loaded(hit.x,hit.z))return false;
  const {x,y,z}=hit;
  if(kind==='home'){
    const p=npcGoSpot(hit,m);if(!p)return false;
    npcColony(m).home=p;colonyAI.restart(m);
  }else if(kind==='bed'){
    const id=world.getMeshType(x,y,z),info=isBed(id)?bedPair(x,y,z,id,world.getMeshType):null;
    if(!info?.partner)return false;
    const p=info.anchor;
    if(playerNpcs.some(a=>a!==m&&a.colony?.bed&&npcCellKey(a.colony.bed)===p.join(',')))return false;
    npcColony(m).bed={x:p[0],y:p[1],z:p[2]};colonyAI.restart(m);
  }else if(kind==='area'){
    const p=npcGoSpot(hit,m),radius=Number(filter);
    if(!p||!validWorkRadius(radius))return false;
    return setNpcWorkArea(m,{x:p.x,y:p.y,z:p.z,radius});
  }else if(kind==='stock')return setChestStockpile(hit,filter,priority);
  else return false;
  saveNpcRoster();return true;
}
function setNpcWorkArea(m,next){
  const c=npcColony(m),old=c.workArea,oldSurvey=c.survey;
  if(next)c.workArea=next;else delete c.workArea;
  delete c.survey;
  if(!saveNpcRoster()){
    if(old)c.workArea=old;else delete c.workArea;
    if(oldSurvey)c.survey=oldSurvey;
    return false;
  }
  if(!m.colonyTask||['harvest','work-area'].includes(m.colonyTask.kind)){
    colonyAI.restart(m);m.colonyHarvestMiss=false;
  }
  return true;
}
const knownStockFilter=filter=>validStockFilter(filter)&&(!exactStockId(filter)||isKnownItem(exactStockId(filter)))&&(listStockIds(filter)??[]).every(isKnownItem);
function manualStockAllowed(keys,id){
  if(!started||mode!=='survival'||roomWorld||!Array.isArray(keys))return true;
  const row=npcStockpiles.find(p=>keys.includes(npcCellKey(p)));
  return !row?.filter.startsWith('restrict:')||acceptsStock(row.filter,id,[]);
}
function stockItemChoices(chestKeys=null){
  const seeds=['raw_iron','coal','cobble','fractured_shard','oak_log','poplar_log','pine_log'];
  const saved=npcStockpiles.flatMap(r=>listStockIds(r.filter)??[exactStockId(r.filter)]).filter(Boolean);
  const slots=[...survival.slots,...(chestKeys?survival.chestSlots(chestKeys):[])];
  const ids=[...new Set([...seeds,...saved,...slots.map(s=>s?.id).filter(Boolean)])];
  if(!chestKeys)return ids.filter(id=>knownStockFilter('exact:'+id)||saved.includes(id)).slice(0,54).map(id=>({id,name:describeItem(id)}));
  return [...new Set([...ids,...BLOCK_BY_ID.keys(),...ICON_TILES])].filter(id=>knownStockFilter('exact:'+id)&&!BLOCK_BY_ID.get(id)?.internal&&!BLOCK_BY_ID.get(id)?.legacyWindow||saved.includes(id)).map(id=>({id,name:describeItem(id)}));
}
function setChestStockpile(hit,filter,priority,rawName){
  if(!hit||hit.portal||hit.platform||!world.loaded(hit.x,hit.z))return false;
  const {x,y,z}=hit;
  if(!isChest(world.getMeshType(x,y,z))||filter!=='off'&&!knownStockFilter(filter))return false;
  const group=chestMembers(x,y,z,world.getMeshType),keys=group.map(p=>p.join(','));
  const previous=npcStockpiles,next=previous.filter(p=>!keys.includes(npcCellKey(p)));
  if(!group.length||filter!=='off'&&next.length>=18)return false;
  if(filter==='off'&&next.length===previous.length)return true;
  if(filter!=='off'){
    const old=previous.find(p=>keys.includes(npcCellKey(p)));
    const name=rawName===undefined?(old?.name??null):parseCompanionName(rawName);
    const selected=priority??old?.priority??'normal';
    if(name===undefined||!validStockPriority(selected))return false;
    next.push({x,y,z,filter,...(selected==='normal'?{}:{priority:selected}),...(name?{name}:{})});
  }
  npcStockpiles=next;
  if(saveNpcRoster())return true;
  npcStockpiles=previous;return false;
}
function npcSpawnSeat(m){
  const c=npcColony(m),occupied=p=>[player,...playerNpcs].some(a=>a!==m&&!a.colony?.respawn&&!a.restorePending&&Math.abs(a.y-p.y)<1.2&&Math.hypot(a.x-p.x,a.z-p.z)<.7);
  const bed=c.bed;
  if(bed){
    world.ensure(chunkCoord(bed.x),chunkCoord(bed.z));
    if(!world.loaded(bed.x,bed.z))return null;
    const type=world.getMeshType(bed.x,bed.y,bed.z),p=isBed(type)?bedPair(bed.x,bed.y,bed.z,type,world.getMeshType):null;
    if(p?.partner){
      const room=npcWorkReach(bed).concat(npcWorkReach({x:p.partner[0],y:p.partner[1],z:p.partner[2]}));
      const seat=room.find(q=>!occupied(q)); if(seat)return seat;
    }
  }
  world.ensure(chunkCoord(7),0);
  for(let r=0;r<=9;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
    if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
    const x=7+a,z=b;
    if(!world.loaded(x,z))continue;
    const y=world.roofY(x,z)+1.001,p={x:x+.5,y,z:z+.5};
    if(playerNpcNav.saferStand(p)&&!occupied(p))return p;
  }
  return null;
}
function npcRejoin(m,now){
  if(now<(m.respawnAt??0))return;
  m.respawnAt=now+1;
  const p=npcSpawnSeat(m);if(!p)return;
  const c=npcColony(m);c.respawn=false;c.returning=Boolean(c.home);
  Object.assign(m,{...p,lastSafe:{...p},hp:20,dead:null,wait:c.mode==='off'&&!c.returning,restorePending:false,
    motion:'idle',segment:null,navStep:null,navVisualY:0,fall:0,fallFrom:null,gripUntil:0,hazardAt:now+1});
  colonyAI.restart(m);saveNpcRoster();
  showToast(portalThai()?'#'+m.id+' เกิดใหม่แล้ว':'NPC #'+m.id+' respawned.');
}
function npcKeepWorkingArea(m){
  if(worldTime<(m.colonyKeep??0))return;
  m.colonyKeep=worldTime+.62;
  const now=performance.now()+1250;holdPortalItemArea(m.x,m.z,now);
  const to=m.colony?.returning?m.colony.home:m.colonyTask?.q??m.colonyProbe??m.mineExit?.at(-1);
  if(to){const t=Math.min(1,12/Math.max(.1,Math.hypot(to.x-m.x,to.z-m.z)));holdPortalItemArea(m.x+(to.x-m.x)*t,m.z+(to.z-m.z)*t,now);}
}
function finishNpc(m){
  const point=npcFetch.dropPoint(m);
  npcFetch.stop(m,point);npcWork.stop(m,point);npcPortalFollow.cancel(m);companionGoStop(m);
  if(npcGoAim?.actor===m)clearNpcGoAim();
  if(npcTrackId===m.id)selectNpcTrack(null);
  if(mode==='survival'&&m.role==='helper'){
    const c=npcColony(m);
    c.respawn=true;c.returning=false;m.respawnAt=worldTime+5;
    m.hp=20;m.dead=null;m.segment=null;m.lampLit=false;colonyAI.restart(m);
    saveNpcRoster();showToast(portalThai()?'#'+m.id+' เสียชีวิต จะเกิดใหม่':'NPC #'+m.id+' died and will respawn.');return;
  }
  m.lookToken=(m.lookToken??0)+1;m.renderer?.dispose();
  playerNpcs.splice(playerNpcs.indexOf(m),1);
  if(npcRosterKey)void clearNpcLook(npcRosterKey,m.id).catch(()=>{});
  saveNpcRoster();saveDrops(true);
  showToast(portalThai()?'#'+m.id+' เสียชีวิตแล้ว':'NPC #'+m.id+' died ('+m.dead+').');
}
let npcAim=null,npcOrderRelock=false,npcOrderUnlockPending=false;
const npcOrder=createNpcMenu(document.querySelector('#npc-order'),{
  read:id=>{
    if(!started||roomWorld||isDead())return null;
    const m=playerNpcs.find(n=>n.id===id&&n.role==='helper'&&!n.colony?.respawn);
    return m?{colony:m.colony??null,colonyIntent:m.colonyIntent,surveyProgress:m.surveyProgress,workDetail:npcWorkDetail(m),goalDelivered:npcGoalDelivered(m),stockDestination:m.colonyTask?.kind==='haul'?npcStockAt(m.colonyTask.destination)?.row.name:null,stockCount:npcStockpiles.length,stockHigh:npcStockpiles.filter(p=>p.priority==='high').length,stockLow:npcStockpiles.filter(p=>p.priority==='low').length,id:m.id,wait:m.wait,portal:!!m.portalTrail?.length,fetch:!!m.fetchJob,
      carry:!!m.fetchJob?.carry,work:m.workJob?.kind??null,hp:m.hp??20,blocked:m.blocked,survival:mode==='survival',debug:npcDebug,lamp:m.lampMode??'auto',watch:m.watch!==false,tracked:npcTrackId===m.id,going:!!m.goJob,name:m.name??null}:null;
  },
  storage:id=>{
    const m=playerNpcs.find(n=>n.id===id&&n.role==='helper'&&!n.colony?.respawn);
    return m?.colony&&mode==='survival'?npcStorageStatus(m):null;
  },
  stockChoices:()=>stockItemChoices(),stockName:id=>describeItem(id),toolLife,
  craftChoices:()=>npcCraftProducts.map(id=>({id,name:describeItem(id)})),craftPreview:npcRecipePreview,craftBatchSize:npcBatchSize,craftIsStation:isNpcStationProduct,
  gatherChoices:()=>npcGatherProducts.map(id=>({id,name:describeItem(id),kind:id.endsWith('_log')?'wood':'ore'})),
  woodChoices:()=>[...BLOCK_BY_ID.keys()].filter(id=>validWoodTarget(id)&&saplingForLog(id)).map(id=>({id,name:describeItem(id)})),
  stockList:()=>npcStockpiles.map(p=>{
    const loaded=world.loaded(p.x,p.z);
    const state=!loaded?'unloaded':!isChest(world.getMeshType(p.x,p.y,p.z))?'missing':npcStockAt(p)?'ready':'blocked';
    return {...p,state,key:npcCellKey(p)};
  }),
  editStock(id,key,filter,priority,rawName){
    if(!started||roomWorld||mode!=='survival'||isDead()||!playerNpcs.some(m=>m.id===id&&m.role==='helper'&&!m.colony?.respawn))return false;
    const i=npcStockpiles.findIndex(p=>npcCellKey(p)===key);
    if(i<0||filter!=='off'&&!knownStockFilter(filter)||!validStockPriority(priority))return false;
    const old=npcStockpiles;npcStockpiles=old.slice();
    if(filter==='off')npcStockpiles.splice(i,1);
    else{
      const {x,y,z}=old[i],name=rawName===undefined?(old[i].name??null):parseCompanionName(rawName);
      if(name===undefined){npcStockpiles=old;return false;}
      npcStockpiles[i]={x,y,z,filter,...(priority==='normal'?{}:{priority}),...(name?{name}:{})};
    }
    if(saveNpcRoster())return true;
    npcStockpiles=old;return false;
  },
  run:runNpcCommand,rename:renameHelper,icon:makeUiIcon,
  suspend:()=>{
    npcOrderRelock=npcOrderUnlockPending=document.pointerLockElement===canvas;
    playing=false;pressed.clear();heldKeyboard.clear();stopMining();mouseDragging=false;
    cancelThrow();cancelWeaponUse();cancelBuildLine();flightTap.reset();
    if(npcOrderRelock)document.exitPointerLock();
    touch?.sync();
  },
  resume:restart=>{
    const capture=npcOrderRelock;npcOrderRelock=false;
    if(restart&&started&&!isDead()&&ui.pause.hidden&&!liveWorldMenu()){
      playing=true;canvas.focus({preventScroll:true});
      if(capture)requestPointer();
    }
    touch?.sync();
  }
});
function aimNpcHelper(origin,dir,limit){
  if(!started||roomWorld||debugFlight||isDead()||player.sneaking||touch?.sneaking||!playerNpcs.length)return null;
  let best=null,near=Math.min(limit,4.5);
  for(const m of playerNpcs){
    if(m.role!=='helper'||m.restorePending||m.colony?.respawn||Math.hypot(m.x-player.x,m.z-player.z)>4.75)continue;
    const pose={x:m.x,y:m.y+(m.navVisualY??0),z:m.z};
    const t=rayProjectileBody(origin,dir,near,pose,.34,1.82);
    if(t===null||t>=near)continue;
    best=m;near=t;
  }
  return best;
}
function tryNpcOrder(){
  if(!started||!playing||roomWorld||!playerNpcs.length||liveWorldMenu()||!ui.pause.hidden||rigPick||platformDemo?.pilot||weaponUse||traversal.rope||lineDrag)return false;
  updateTarget();
  return !!npcAim&&npcOrder.open(npcAim);
}
let npcRosterKey=null,npcRosterJSON=null,npcCheckpoint=0,npcLookQueue=Promise.resolve();
const npcRosterStorageKey=()=>worldSlotKey(NPC_SAVE_KEYS[mode]);
const presetNpcSkin=ref=>ref&&Object.hasOwn(SKIN_PRESETS,ref)?{ref}:null;
function saveNpcRoster(){
  if(!started||roomWorld||inRoomSave()||!npcRosterKey||npcRosterKey!==npcRosterStorageKey())return;
  try{
    const value=packNpcRoster(playerNpcs,playerNpcNav.stand,npcTrackId,npcStockpiles,legacyGroundZones);
    if(!validNpcRoster(value)||(!value.helpers.length&&!value.stock?.length&&!value.zones?.length&&npcRosterJSON===null))return;
    const json=JSON.stringify(value);
    if(json!==npcRosterJSON){localStorage.setItem(npcRosterKey,json);npcRosterJSON=json;}
    return true;
  }catch{return false;}
}
function restoreNpcRoster(){
  npcRosterKey=npcRosterStorageKey();npcRosterJSON=null;npcCheckpoint=worldTime+3;
  try{
    const raw=localStorage.getItem(npcRosterKey);
    if(!raw)return;
    const value=JSON.parse(raw);
    if(!validNpcRoster(value)||(!value.helpers.length&&!value.stock?.length&&!value.zones?.length&&npcRosterJSON===null))return;
    npcRosterJSON=raw;npcTrackId=value.tracked??null;npcStockpiles=value.stock??[];legacyGroundZones=value.zones??[];
    for(const h of value.helpers){
      const {id,x,y,z,yaw,wait,skin,look,lamp,watch,name,hp=20,colony}=h;
      playerNpcs.push({id,role:'helper',x,y,z,yaw,wait,hp,terrain:false,gaitPhase:0,history:{},motion:'idle',
        colony:colony?{...colony,bag:survival.npcPack(id)??colony.bag}:undefined,
        lampMode:lamp??'auto',watch:watch!==false,name:name??null,lastSafe:{x,y,z},restorePending:true,restoreAt:0,lookRestore:true,savedSkin:skin,savedLook:look});
      npcSerial=Math.max(npcSerial,id);
    }
  }catch{}
}
function resolveSavedNpc(m){
  if(!m.restorePending)return true;
  if(worldTime<m.restoreAt||!world.loaded(Math.floor(m.x),Math.floor(m.z)))return false;
  m.restoreAt=worldTime+1;
  const base=Math.round(m.y)+.001,point={x:m.x,y:base,z:m.z},good=p=>
    playerNpcNav.stand(p)&&![player,...playerNpcs].some(other=>other!==m&&other.restorePending!==true&&
      Math.abs(other.y-p.y)<1.25&&Math.hypot(other.x-p.x,other.z-p.z)<.65);
  let safe=good(point)?point:null;
  for(let r=0;r<=3&&!safe;r++)for(const dy of [0,1,-1,2,-2,3,-3]){
    for(let dx=-r;dx<=r&&!safe;dx++)for(let dz=-r;dz<=r&&!safe;dz++){
      if(Math.max(Math.abs(dx),Math.abs(dz))!==r)continue;
      const p={x:Math.floor(point.x)+dx+.5,y:base+dy,z:Math.floor(point.z)+dz+.5};
      if(good(p))safe=p;
    }
    if(safe)break;
  }
  if(!safe)return false;
  Object.assign(m,safe);m.lastSafe=safe;m.restorePending=false;
  return true;
}
function restoreNpcLookWhenNear(m){
  if(!m.lookRestore||m.restorePending||Math.hypot(m.x-player.x,m.z-player.z)>80)return;
  m.lookRestore=false;
  const at=npcRosterKey,initial=m.lookToken;
  const active=()=>npcRosterKey===at&&!roomWorld&&playerNpcs.includes(m)&&m.lookToken===initial;
  npcLookQueue=npcLookQueue.catch(()=>{}).then(async()=>{
    if(!active())return;
    const own=m.savedLook?await loadNpcLook(at,m.id,m.savedLook).catch(()=>null):null;
    if(active())await npcAppearance(m,own?.file??null,own?.skin??presetNpcSkin(m.savedSkin),{persist:false,quiet:true});
  });
}
function rememberNpcAppearance(m,file,skin){
  const scope=npcRosterKey,active=()=>npcRosterKey===scope&&!roomWorld&&playerNpcs.includes(m)&&m.role==='helper';
  if(!scope||!active())return;
  const skinRef=skinReference(skin?.ref);
  if(!file&&!skin?.blob){
    const hadFile=m.savedLook;
    m.savedSkin=skinRef;m.savedLook=null;saveNpcRoster();
    if(hadFile)void clearNpcLook(scope,m.id).catch(()=>{});
    return;
  }
  const revision=globalThis.crypto?.randomUUID?.(),ticket=m.lookToken;
  if(!revision){showToast('NPC appearance could not be saved in this browser.');return;}
  void saveNpcLook(scope,m.id,revision,file,skin).then(()=>{
    if(active()&&m.lookToken===ticket){m.savedSkin=skinRef;m.savedLook=revision;saveNpcRoster();}
  }).catch(()=>{if(active()&&m.lookToken===ticket)showToast('NPC appearance is active but could not be saved.');});
}

const npcWatchLabel=document.querySelector('#npc-danger');
const npcWatchDirections={
  ahead:['↑','Ahead','ด้านหน้า'],aheadRight:['↗','Front right','เฉียงหน้าขวา'],right:['→','Right','ขวา'],
  backRight:['↘','Behind right','เฉียงหลังขวา'],behind:['↓','Behind','ด้านหลัง'],backLeft:['↙','Behind left','เฉียงหลังซ้าย'],
  left:['←','Left','ซ้าย'],aheadLeft:['↖','Front left','เฉียงหน้าซ้าย'],above:['↑','Above','ด้านบน'],below:['↓','Below','ด้านล่าง']
};
const npcWatch=createCompanionWatch({
  loaded:p=>world.loaded(Math.floor(p.x),Math.floor(p.z)),
  see:(a,ah,b,bh)=>mobSight(a.x,a.y+ah,a.z,b.x,b.y+bh,b.z),
  classify:(m,group)=>{
    if(group==='night'){
      const priority=nightDanger(m,mobs.warded);
      return priority?{priority,height:m.day?.68:1.5,name:m.day?DAY_MOB_NAME:NIGHT_MOB_NAME}:null;
    }
    const spec=ANOMALY_FIELDS[m.key],priority=anomalyDanger(m,spec);
    return priority?{priority,height:spec.h*.59,name:spec.name}:null;
  }
});
function updateNpcDangerHud(){
  const enabled=started&&playing&&hudVisible&&!roomWorld&&!debugFlight&&!isDead()&&mode==='survival'&&
    ui.pause.hidden&&!liveWorldMenu()&&playerNpcs.some(m=>m.role==='helper'&&m.watch!==false);
  const cue=enabled?npcWatch.pulse(worldTime,player,playerNpcs,mobs.mobs,anomalies.mobs):null;
  if(!cue){if(!npcWatchLabel.hidden)npcWatchLabel.hidden=true;return;}
  const [icon,en,th]=npcWatchDirections[warningDirection(player,cue.mob)],thai=portalThai();
  const label=companionName(cue.helper,thai?'ผู้ช่วย':'Helper')+(thai?' เตือน: '+cue.name+' '+th:': '+cue.name+' '+en.toLowerCase());
  const [arrow,caption]=npcWatchLabel.children;
  if(arrow.textContent!==icon)arrow.textContent=icon;
  if(caption.textContent!==label)caption.textContent=label;
  if(npcWatchLabel.hidden)npcWatchLabel.hidden=false;
}

let npcTrackId=null;
const npcTrackerHud=document.querySelector('#npc-tracker'),npcTrackerArrow=npcTrackerHud.querySelector('i'),npcTrackerCaption=npcTrackerHud.querySelector('span');
const npcTrackLoaded=(x,z)=>world.loaded(Math.floor(x),Math.floor(z));
function npcMapMarks(){
  if(!started||roomWorld||!playerNpcs.length)return [];
  const marks=[];
  for(const m of playerNpcs){
    const p=companionMark(m,npcTrackLoaded,npcTrackId);
    if(p)marks.push({...p,status:companionMapStatus(m,p,player),label:companionName(m,portalThai()?'ผู้ช่วย':'Helper'),savedLabel:portalThai()?'จุดล่าสุด':'Last known'});
  }
  return marks;
}
function npcMapDebugPath(){
  if(!npcDebug||npcTrackId===null||!started||roomWorld)return null;
  const m=playerNpcs.find(a=>a.id===npcTrackId&&a.role==='helper');
  if(!m||m.wait||m.restorePending||!npcTrackLoaded(m.x,m.z)||Math.hypot(m.x-player.x,m.z-player.z)>220)return null;
  const next=m.route?.slice(m.index??0,(m.index??0)+64);
  if(!next?.length)return null;
  return [m,...next];
}
function selectNpcTrack(id){
  if(!started||roomWorld||isDead())return false;
  if(id!==null&&!playerNpcs.some(m=>m.id===id&&m.role==='helper'))return false;
  npcTrackId=id;saveNpcRoster();return true;
}
function updateNpcTrackerHud(){
  const m=npcTrackId!==null&&started&&playing&&!roomWorld&&hudVisible&&!isDead()&&ui.pause.hidden&&!liveWorldMenu()?
    playerNpcs.find(m=>m.id===npcTrackId):null;
  const mark=m?companionMark(m,npcTrackLoaded,npcTrackId):null;
  if(!mark){if(!npcTrackerHud.hidden)npcTrackerHud.hidden=true;return;}
  const {distance,height,close,rotation}=companionBearing(player,mark),thai=portalThai();
  const label=companionName(m,thai?'ผู้ช่วย':'Helper')+' · '+(close?(thai?'อยู่ใกล้':'Nearby'):distance+(thai?' บล็อก':' blocks'))+
    (Math.abs(height)>2?' · Y '+(height>0?'+':'')+height:'')+(mark.stale?' · '+(thai?'จุดล่าสุด':'Last known'):'');
  if(npcTrackerCaption.textContent!==label)npcTrackerCaption.textContent=label;
  if(npcTrackerArrow.textContent!==(close?'•':'↑'))npcTrackerArrow.textContent=close?'•':'↑';
  const turn=(close?0:rotation)+'deg';
  if(npcTrackerArrow.style.getPropertyValue('--helper-turn')!==turn)npcTrackerArrow.style.setProperty('--helper-turn',turn);
  const stale=String(mark.stale);
  if(npcTrackerHud.dataset.stale!==stale)npcTrackerHud.dataset.stale=stale;
  if(npcTrackerHud.hidden)npcTrackerHud.hidden=false;
}

let npcGoAim=null,chestAreaAim=null;
const npcGoHud=document.querySelector('#npc-go');
function clearNpcGoAim(){
  if(!npcGoAim)return false;
  npcGoAim=null;npcGoHud.hidden=true;return true;
}
const npcGoHand=()=>touch?.enabled?'Place':'right-click';
function npcGoSpot(hit,m){
  return companionGoPoint(hit,m,{
    ground:b=>{const id=getBlock(b.x,b.y,b.z)?.type,def=BLOCK_BY_ID.get(id);return !!def&&!def.partial&&!def.plant&&!def.fluid&&!def.cutout;},
    stand:p=>playerNpcNav.stand(p)&&!ambientWaterAt(p.x,p.y+.33,p.z),
    occupied:(p,actor)=>[player,...playerNpcs].some(n=>n!==actor&&!n.restorePending&&Math.abs(n.y-p.y)<1.15&&Math.hypot(n.x-p.x,n.z-p.z)<.81)
  });
}
function updateNpcGoHud(){
  if(chestAreaAim){
    if(!chestAreaActive()){clearChestArea();return;}
    const t=chestAreaAim.first?areaText('Select the opposite floor corner','เลือกมุมพื้นฝั่งตรงข้าม'):areaText('Select the first floor corner','เลือกมุมพื้นแรก');
    const text=t+' · '+npcGoHand();
    npcGoHud.hidden=!playing||liveWorldMenu()||!hudVisible;
    if(npcGoHud.textContent!==text)npcGoHud.textContent=text;
    return;
  }
  if(!npcGoAim)return;
  const m=npcGoAim.actor;
  if(!started||roomWorld||isDead()||debugFlight||!playerNpcs.includes(m)||worldTime>=npcGoAim.end){clearNpcGoAim();return;}
  const active=playing&&!liveWorldMenu()&&hudVisible;
  npcGoHud.hidden=!active;
  if(!active)return;
  const label=portalThai()?'ผู้ช่วย #'+m.id+' · เล็งพื้น แล้วกด '+(touch?.enabled?'Place':'คลิกขวา'):'Helper #'+m.id+' · Aim at floor, then '+npcGoHand();
  const kind=npcGoAim.kind;
  const text=kind==='area'?(portalThai()?'เล็งจุดกลางเขตงาน':'Aim at the work area center')+' · '+npcGoHand():kind?(portalThai()?({stock:'ชี้หีบ',home:'ชี้พื้นให้เป็นบ้าน',bed:'ชี้เตียงของ NPC'})[kind]+' แล้วกด '+npcGoHand():({stock:'Aim at the chest',home:'Aim at the home floor',bed:'Aim at the bed'})[kind]+', then '+npcGoHand()):label;
  if(npcGoHud.textContent!==text)npcGoHud.textContent=text;
}
const areaText=(en,th)=>portalThai()?th:en;
function chestAreaActive(){return chestAreaAim&&started&&mode==='survival'&&!roomWorld&&!isDead()&&!debugFlight&&worldTime<chestAreaAim.end;}
function clearChestArea(){chestAreaAim=null;npcGoHud.hidden=true;}
function beginChestArea(filter,priority){
  if(!liveChestStockAnchor()||!knownStockFilter(filter)||!validStockPriority(priority))return false;
  clearNpcGoAim();chestAreaAim={filter,priority,first:null,end:worldTime+45};closeInventory(true);return true;
}
function chestAreaPoint(){
  const h=currentTarget;
  if(!h||h.portal||h.platform||h.normal?.[1]!==1)return null;
  return {x:h.x,y:h.y-(isChest(world.getMeshType(h.x,h.y,h.z))?1:0),z:h.z};
}
function chestAreaRect(a,b){
  if(!a||!b||a.y!==b.y||Math.abs(a.x-b.x)>=12||Math.abs(a.z-b.z)>=12)return null;
  return {x:Math.min(a.x,b.x),y:a.y,z:Math.min(a.z,b.z),x1:Math.max(a.x,b.x),z1:Math.max(a.z,b.z)};
}
function registerChestArea(rect,filter,priority){
  const {x,y,z,x1,z1}=rect,previous=npcStockpiles,next=previous.slice(),visited=new Set();let found=0;
  for(let i=x;i<=x1;i++)for(let j=z;j<=z1;j++){
    const h=y+1;
    if(!world.loaded(i,j))return {error:'unloaded'};
    if(!isChest(world.getMeshType(i,h,j)))continue;
    const group=chestMembers(i,h,j,world.getMeshType),keys=group.map(q=>q.join(','));
    if(!keys.length||keys.some(k=>visited.has(k)))continue;
    if(group.some(([a,,b])=>!world.loaded(a,b)))return {error:'unloaded'};
    keys.forEach(k=>visited.add(k));found++;
    if(previous.some(p=>keys.includes(npcCellKey(p))))continue;
    next.push({x:i,y:h,z:j,filter,...(priority==='normal'?{}:{priority})});
  }
  if(next.length>18)return {error:'cap'};
  const count=next.length-previous.length;
  if(!count)return {count,found};
  npcStockpiles=next;
  if(!saveNpcRoster()){npcStockpiles=previous;return {error:'save'};}
  return {count,found};
}
function confirmChestArea(){
  if(!chestAreaAim)return false;
  if(!chestAreaActive()){clearChestArea();return false;}
  if(!playing||liveWorldMenu())return false;
  updateTarget();
  const p=chestAreaPoint(),a=chestAreaAim;
  if(!p){showToast(areaText('Aim at the top of a floor block or chest.','เล็งด้านบนของพื้นหรือหีบ'));return true;}
  if(!a.first){a.first=p;return true;}
  const rect=chestAreaRect(a.first,p);
  if(!rect){showToast(areaText('Use the same floor level and up to 12 × 12 blocks.','เลือกพื้นระดับเดียวกัน ขนาดไม่เกิน 12 × 12 บล็อก'));return true;}
  const result=registerChestArea(rect,a.filter,a.priority);
  if(result.error){
    const error={unloaded:areaText('Part of the area is not loaded.','พื้นที่บางส่วนยังไม่โหลด'),cap:areaText('Too many stockpiles. No changes made.','เกินจำนวนหีบงาน ไม่ได้เปลี่ยนค่าใด ๆ'),save:areaText('Could not save. No changes made.','บันทึกไม่สำเร็จ ไม่ได้เปลี่ยนค่าใด ๆ')};
    showToast(error[result.error]);return true;
  }
  clearChestArea();
  showToast(result.count?areaText('Stockpiles added: ','เพิ่มหีบงานแล้ว ')+result.count:
    result.found?areaText('All chests here are already assigned.','หีบในพื้นที่ตั้งไว้แล้วทุกใบ'):areaText('No chests on this floor.','ไม่มีหีบที่ระดับพื้นนี้'));
  return true;
}
function tryNpcGoConfirm(){
  if(chestAreaAim&&confirmChestArea())return true;
  if(!npcGoAim)return false;
  const {actor:m}=npcGoAim;
  if(!started||!playing||roomWorld||liveWorldMenu()||debugFlight||rigPick||isDead()||!playerNpcs.includes(m)){clearNpcGoAim();return false;}
  updateTarget();
  if(npcGoAim.kind){
    const kind=npcGoAim.kind,ok=npcSetDestination(m,kind,currentTarget,npcGoAim.filter,npcGoAim.priority);
    if(ok)clearNpcGoAim();
    showToast(portalThai()?(ok?'บันทึกจุดของ NPC แล้ว':'ชี้บล็อกที่ตรงกับคำสั่ง'):(ok?'NPC destination set.':'Aim at a valid block for this order.'));
    return true;
  }
  const p=npcGoSpot(currentTarget,m);
  if(!p){showToast(portalThai()?'เลือกพื้นเต็มบล็อกที่ผู้ช่วยยืนได้':'Choose clear, solid ground for the helper.');return true;}
  clearNpcGoAim();npcFetch.stop(m,npcFetch.dropPoint(m));npcWork.stop(m,npcFetch.dropPoint(m));companionGoStart(m,p,worldTime);
  showToast(portalThai()?'ผู้ช่วย #'+m.id+' กำลังไปยังจุดที่เลือก':'Helper #'+m.id+' is moving to the marked spot.');
  return true;
}

function clearPlayerNpcs(){
  helperDoorClosers.reset();
  clearNpcGoAim();clearChestArea();
  npcTrackId=null;npcTrackerHud.hidden=true;
  npcWatch.reset();npcWatchLabel.hidden=true;
  npcRosterKey=null;npcRosterJSON=null;
  npcOrder.close(false);npcAim=null;
  for(const m of playerNpcs){npcFetch.stop(m,null);npcWork.stop(m,null);}
  npcCompanion.reset();
  for(const m of playerNpcs){m.lookToken=(m.lookToken??0)+1;m.renderer?.dispose();}
  playerNpcs.length=0;npcHomes=null;npcStockpiles=[];legacyGroundZones=[];npcSerial=0;npcTurn=0;
}
function tickNpcLamp(m){
    if(!world.loaded(Math.floor(m.x),Math.floor(m.z))||!companionLampAllowed(m)||ambientWaterAt(m.x,m.y+.86,m.z)){m.lampLit=false;m.lampNext=0;return;}
    if(m.lampMode==='on'){m.lampLit=true;return;}
    if(worldTime<(m.lampNext??0))return;
    m.lampNext=worldTime+.58+(m.id%4)*.07;
    const seconds=mode==='survival'?dayClock.seconds:creativeMinute===null?null:daySecondForMinute(creativeMinute);
    const sky=seconds===null?null:daylightAt(seconds);
    const outdoors=world.roofY(Math.floor(m.x),Math.floor(m.z),actorSkyOpaque)<Math.floor(m.y+1);
    const light=outdoors&&(sky?.direct??1)>.75?15:readCpmWorldLight(m,sky).value;
    m.lampLit=companionLampDecision(m.lampMode??'auto',m.lampLit,light);
  }
  function stepPlayerNpcs(dt){
  if(roomWorld||isDead())return;
  const leader=debugFlight??player;
  const closed=helperDoorClosers.step(worldTime,readAutoDoor,()=>[player,...playerNpcs,...mobs.mobs,...wildlife.mobs],
    d=>changeDoor(d.x,d.y,d.z,d.type,true));
  if(closed&&mode==='survival')saveWorld(false);
  if(!playerNpcs.length)return;
  const n=playerNpcs.length,budget=Math.min(.05,dt);
  if(!debugFlight&&playerNpcs.some(n=>n.role==='helper'))npcCompanion.observe(player,worldTime);
  let searched=false;
  for(let i=0;i<n;i++){
    const m=playerNpcs[(i+npcTurn)%n];
    if(m.colony?.respawn){npcRejoin(m,worldTime);continue;}
    if(m.colony?.returning||m.colony?.mode&&m.colony.mode!=='off')npcKeepWorkingArea(m);
    if(!resolveSavedNpc(m))continue;
    restoreNpcLookWhenNear(m);
    if(!world.loaded(Math.floor(m.x),Math.floor(m.z))&&!m.portalTrail?.length)continue;
    if(debugFlight){
      if(!m.segment){m.route=null;m.navStep=null;m.navVisualY=0;}
      playerNpcNav.tick(m,{...m,kind:'park'},budget,worldTime,()=>false,leader);
      npcFacing(m,budget,m);npcHazards(m,budget);
      continue;
    }
    if(mode==='survival'&&!roomWorld&&m.role==='helper'&&!m.portalTrail?.length&&
      playerNpcNav.recoverEmbedded(m,worldTime,q=>[player,...playerNpcs].some(a=>a!==m&&Math.abs(a.y-q.y)<1.2&&Math.hypot(a.x-q.x,a.z-q.z)<.8))){
      if(m.colonyTask){m.colonyTask.until+=budget;m.colonyTask.begin=null;}
      m.intent='embedded';npcFacing(m,budget,m);npcHazards(m,budget);continue;
    }
    const portal=m.portalTrail?.length?npcPortalFollow.plan(m,budget,worldTime):null;
    const fetch=m.fetchJob?npcFetch.decide(m,player,worldTime,Boolean(portal)):null;
    const work=m.workJob?npcWork.decide(m,player,worldTime,Boolean(portal)):null;
    if(portal?.handled){m.intent=portal.crossed?'follow':'portal';
      if(portal.crossed)m.bodyYaw=m.yaw;
      npcFacing(m,budget,player);npcFetch.pose(m);npcHazards(m,budget);
      if(m.role==='helper')tickNpcLamp(m);continue;
    }
    const colony=mode==='survival'&&!portal&&!m.fetchJob&&!m.goJob&&!m.workJob?colonyAI.step(m,worldTime):null;
    if(!portal&&!colony&&Math.hypot(m.x-player.x,m.z-player.z)>220)continue;
    const order=m.goJob?companionGoStep(m,worldTime,playerNpcNav.stand):null;
    if(order?.arrived){m.intent='wait';saveNpcRoster();showToast(portalThai()?'ผู้ช่วย #'+m.id+' ถึงจุดแล้วและจะรออยู่ตรงนี้':'Helper #'+m.id+' reached the spot and is waiting.');}
    if(order?.failed){saveNpcRoster();showToast(portalThai()?'ผู้ช่วย #'+m.id+' ไปถึงจุดที่เลือกไม่ได้':'Helper #'+m.id+' could not reach the marked spot.');}
    let target=portal?.target??order?.target??colony??work??fetch??(m.role==='helper'&&!m.wait&&!m.segment?npcCompanion.target(m,player.grounded===false&&ambientWaterAt(player.x,player.y+.45,player.z)?{...player,npcSwimming:true}:player,playerNpcs):player);
    m.intent=m.wait?'wait':m.workJob?m.workJob.kind:target.kind==='roam'?'follow':target.kind??'follow';
    if(m.role==='helper'&&!m.wait&&!m.moving&&m.motion==='idle'&&!m.segment&&
        !portal&&!order&&!work&&!fetch&&!colony&&Math.hypot(m.x-target.x,m.z-target.z)>3.45){
      if(!m.glanceUntil){m.glanceUntil=worldTime+.28;m.lookAfter=0;}
      if(worldTime<m.glanceUntil)target={...m,kind:'park'};
    }else if(m.moving||m.wait||portal||order||work||fetch||colony)m.glanceUntil=0;
    playerNpcNav.tick(m,target,budget,worldTime,()=>{if(searched)return false;searched=true;return true;},player);
    npcFacing(m,budget,player);npcWork.pose(m,m.bodyYaw??m.yaw);npcHazards(m,budget);
    if(m.fetchJob?.carry)npcFetch.pose(m);
    if(m.role==='helper'&&world.loaded(Math.floor(m.x),Math.floor(m.z)))tickNpcLamp(m);
    if(m.role==='helper'&&!m.segment&&worldTime>=(m.nextSafe??0)&&playerNpcNav.stand(m)){
      m.nextSafe=worldTime+.38;m.lastSafe={x:m.x,y:m.y,z:m.z};
    }
  }
  for(const m of playerNpcs.filter(a=>a.dead))finishNpc(m);
  npcTurn=(npcTurn+1)%Math.max(1,playerNpcs.length);
  if(worldTime>=npcCheckpoint){npcCheckpoint=worldTime+5;saveNpcRoster();}
}
async function npcAppearance(m,file,skin,{persist=true,quiet=false}={}){
  const ticket=m.lookToken=(m.lookToken??0)+1;
  const active=()=>!roomWorld&&playerNpcs.includes(m)&&m.lookToken===ticket;
  let renderer;
  try{
    if(file&&/\.bbmodel$/i.test(file.name))renderer=await loadCpmRenderer(gl,await openVanillaModel(file,skin),{vanillaBody:true,vanillaPose:true});
    else if(file&&/\.(cpmproject|cpmmodel)$/i.test(file.name)){
      const prepared=await prepareCpmFile(file,active,{background:true});
      if(!active())return;
      try{renderer=await loadNativeWorldModel(gl,file,active,{prepared,staging:true});}
      catch(error){if(!active()||!/\.cpmproject$/i.test(file.name))throw error;renderer=await loadCpmRenderer(gl,await readBrowserCpmProject(file,prepared));}
      if(active()&&skin&&renderer.replacePlayerSkin){
        const bmp=await createImageBitmap(await normalizeSkin(skin.blob??await fetchSkin(skin.ref)));
        try{
          const c=document.createElement('canvas');c.width=c.height=64;
          const ctx=c.getContext('2d',{willReadFrequently:true});
          ctx.drawImage(bmp,0,0);
          if(active()){const swapped=await renderer.replacePlayerSkin(new Uint8Array(ctx.getImageData(0,0,64,64).data));if(!swapped&&!quiet)showToast('NPC model keeps its embedded texture.');}
        }finally{bmp.close();}
      }
    }else if(file)throw Error('Choose a CPM or Blockbench model.');
    else if(skin)renderer=await loadVanillaHand(gl,skin.ref,skin.blob);
    if(!active())return;
    renderer?.publish?.();
    m.renderer?.dispose();m.renderer=renderer;renderer=null;
    m.modelFile=file;m.skin=skin;
    if(persist&&m.role==='helper')rememberNpcAppearance(m,file,skin);
    if(!quiet)showToast('NPC '+m.id+' | '+(file?.name??skin?.name??'Default player'));
  }catch(error){if(active()&&!quiet)showToast('NPC '+m.id+': '+(error.message||'Appearance could not be loaded.'));}
  finally{renderer?.dispose();}
}
function npcChooseFile(m,model){
  const input=document.createElement('input');input.type='file';input.accept=model?'.bbmodel,.cpmproject,.cpmmodel':'.png,image/png';
  input.addEventListener('change',()=>{
    const file=input.files?.[0];if(!file||roomWorld||!playerNpcs.includes(m))return;
    if(!model&&(!/\.png$/i.test(file.name)||file.size>131072)){showToast('Choose a PNG skin under 128 KiB.');return;}
    if(model&&file.size>32*1024*1024){showToast('Choose a model under 32 MiB.');return;}
    void npcAppearance(m,model?file:m.modelFile,model?m.skin:{ref:DEFAULT_SKIN,name:file.name,blob:file});
  },{once:true});
  input.click();
}
function renameHelper(id,raw){
  const m=!roomWorld&&started&&!isDead()?playerNpcs.find(a=>a.id===id&&a.role==='helper'):null;
  const next=parseCompanionName(raw);
  if(!m||next===undefined)return false;
  m.name=next;saveNpcRoster();return true;
}
function setNpcWaiting(m,wait){
  if(m.colony){m.colony.mode='off';m.colony.returning=false;colonyAI.restart(m);}
  npcFetch.stop(m,npcFetch.dropPoint(m));npcWork.stop(m,npcFetch.dropPoint(m));companionGoStop(m);
  if(npcGoAim?.actor===m)clearNpcGoAim();
  m.wait=wait;
  if(wait)npcPortalFollow.cancel(m);
  else{
    m.route=null;m.next=worldTime;m.stalls=0;
    m.helperGoal=m.helperMark=m.helperFormationBlock=null;m.helperTrailSeq=0;m.intent='follow';
  }
  m.editing=null;
}
function mapNpcOrder(id,wait){
  if(!started||roomWorld||isDead()||id!==npcTrackId)return false;
  const m=playerNpcs.find(n=>n.role==='helper'&&n.id===id);
  const mark=m&&companionMark(m,npcTrackLoaded,npcTrackId);
  if(!mark)return false;
  const status=companionMapStatus(m,mark,player);
  if(status==='away'||status==='portal'||wait!==(status==='follow'||status==='blocked'))return false;
  setNpcWaiting(m,wait);saveNpcRoster();return true;
}
function recallNpcHelpers(){
  if(!started||roomWorld||isDead())return null;
  const group=playerNpcs.filter(m=>m.role==='helper');
  if(!group.length)return null;
  let changed=0,deferred=0;
  for(const m of group){
    if(m.wait||m.goJob||m.fetchJob||m.workJob||m.colony?.returning||m.colony?.mode&&m.colony.mode!=='off'||npcGoAim?.actor===m){setNpcWaiting(m,false);changed++;}
    if(m.restorePending||!npcTrackLoaded(m.x,m.z)||Math.hypot(m.x-player.x,m.z-player.z)>220)deferred++;
  }
  if(changed)saveNpcRoster();
  const thai=portalThai();
  return {
    text:(thai?(changed?'เรียกผู้ช่วย '+group.length+' ตัวให้เดินตาม':'ผู้ช่วย '+group.length+' ตัวอยู่ในโหมดเดินตามแล้ว') :
      (changed?'Called '+group.length+' helpers to follow.':group.length+' helpers are already set to follow.'))+
      (deferred?(thai?' · '+deferred+' ตัวยังอยู่นอกระยะ':' '+deferred+' still out of range.'):'')
  };
}
function runNpcCommand(line){
  const say=(text,kind='system')=>[{kind,text}];
  if(!started||roomWorld||isDead())return say('Player NPCs are available in offline worlds only.','error');
  const [,cmd='',a='',b='',priority='',...extra]=line.toLowerCase().trim().split(/\s+/);
  if((cmd==='come'||cmd==='follow')&&a==='all'&&!b){
    const recall=recallNpcHelpers();
    return recall?say(recall.text):say(portalThai()?'ยังไม่มีผู้ช่วยให้เรียก':'No helpers to recall.','error');
  }
  if(cmd==='rename'){
    const match=/^\s*\/npc\s+rename\s+([1-9]\d*)(?:\s+(.*))?$/iu.exec(line);
    if(!match||!renameHelper(Number(match[1]),match[2]??''))return say('Use /npc rename <helper ID> [name up to 32 characters].','error');
    return say(match[2]?'Helper renamed.':'Helper name reset.');
  }
  if(cmd==='debug'&&['on','off',''].includes(a)){npcDebug=a==='on'||(!a&&!npcDebug);return say('NPC path debug '+(npcDebug?'ON':'OFF'));}
  if(cmd==='list')return say(playerNpcs.length?playerNpcs.map(m=>'#'+m.id+' '+(m.name?m.name+' / ':'')+m.role+(m.role==='helper'?' ('+(m.intent??'follow')+')':m.wait?' (waiting)':'')+(m.terrain?' [terrain]':'')).join(' | '):'No NPCs. Use /npc spawn helper.');
  if(cmd==='clear'){clearNpcGoAim();for(const m of playerNpcs){npcFetch.stop(m,npcFetch.dropPoint(m));npcWork.stop(m,npcFetch.dropPoint(m));m.lookToken=(m.lookToken??0)+1;m.renderer?.dispose();}const scope=npcRosterKey;playerNpcs.length=0;npcTrackId=null;npcCompanion.reset();saveNpcRoster();if(scope)void clearNpcLookScope(scope).catch(()=>{});return say('NPCs removed. Home zones remain.');}
  if(cmd==='home'){
    const zones=npcHomeZones();
    if(a==='list')return say(zones.length?zones.map(([x,y,z,r],i)=>(i+1)+': '+[x,y,z].join(',')+' r'+r).join(' | '):'No marked homes. Survival bunk protection is automatic.');
    if(a==='remove'){
      if(!/^\d+$/.test(b)||!zones[Number(b)-1])return say('Use /npc home list, then /npc home remove <number>.','error');
      zones.splice(Number(b)-1,1);
    }else{
      const r=a==='add'?(b?Number(b):20):a?Number(a):20;
      if(!Number.isInteger(r)||r<6||r>64||zones.length>=32)return say('Use /npc home [radius 6-64]. Limit 32 per world.','error');
      zones.push([Math.floor(player.x),Math.floor(player.y),Math.floor(player.z),r]);
    }
    try{localStorage.setItem(npcHomeKey(),JSON.stringify(zones));}
    catch{return say('Home zones updated for this session only; browser could not save them.','error');}
    return say(a==='remove'?'Home protection removed.':'Home protected from NPC block edits in radius '+zones.at(-1)[3]+'.');
  }
  if(cmd==='spawn'&&['','helper','hunter','player','manhunter'].includes(a)){
    if(playerNpcs.length>=4)return say('NPC trial limit: four.','error');
    const role=a==='manhunter'?'hunter':a||'helper';
    let pos=null;
    spawn: for(const dist of [3,4.4,5.7])for(const off of [0,.65,-.65,1.3,-1.3,Math.PI]){
      const yaw=player.yaw+off,x=Math.floor(player.x+Math.sin(yaw)*dist)+.5,z=Math.floor(player.z-Math.cos(yaw)*dist)+.5;
      for(const h of [0,1,-1,2,-2,3,-3]){
        const y=Math.round(player.y)+h+.001,p={x,y,z};
        if(playerNpcNav.stand(p)&&playerNpcs.every(m=>Math.hypot(m.x-x,m.y-y,m.z-z)>1)&&mobSight(player.x,player.y+1.5,player.z,x,y+1.25,z)){pos=p;break spawn;}
      }
    }
    if(!pos)return say('No clear floor nearby. Look toward an open space.','error');
    const m={...pos,id:++npcSerial,role,yaw:player.yaw+Math.PI,gaitPhase:0,history:{},terrain:false,motion:'idle'};
    playerNpcs.push(m);
    if(role==='helper'&&mode==='survival')survival.commitNpcPacks(m.id,npcColony(m).bag);
    if(role==='hunter')void npcAppearance(m,null,{ref:'wg308'});
    else if(role==='helper'){m.lastSafe=pos;m.savedSkin='wg2233';saveNpcRoster();void npcAppearance(m,null,{ref:'wg2233'},{persist:false});}
    return say('NPC #'+m.id+' '+role+' spawned. Block edits OFF. /npc debug on shows its route.');
  }
  const m=playerNpcs.find(n=>String(n.id)===a);
  if(cmd==='go'){
    if(a==='off'){clearNpcGoAim();return say('Helper targeting cancelled.');}
    if(m?.role!=='helper'||m.restorePending||m.portalTrail?.length||Math.hypot(m.x-player.x,m.z-player.z)>15)
      return say('Use /npc go <nearby helper ID>.','error');
    npcGoAim={actor:m,end:worldTime+15,point:null};
    return say('Aim at a floor and '+npcGoHand()+'.');
  }
  if(cmd==='track'){
    if(a==='off'||m?.role==='helper'&&(b==='off'||!b&&npcTrackId===m.id)){
      selectNpcTrack(null);return say('Helper tracking off.');
    }
    if(m?.role==='helper'&&selectNpcTrack(m.id))return say('Tracking helper #'+m.id+'.');
    return say('Use /npc track <helper ID> or /npc track off.','error');
  }
  if(cmd==='watch'&&m?.role==='helper'){
    if(!['off','on'].includes(b))return say('Use /npc watch '+m.id+' on|off.','error');
    m.watch=b==='on';if(!m.watch)npcWatchLabel.hidden=true;saveNpcRoster();
    return say('NPC #'+m.id+' danger warnings: '+b+'.');
  }
  if(cmd==='lamp'&&m?.role==='helper'){
    if(!validNpcLamp(b))return say('Use /npc lamp '+m.id+' auto|on|off.','error');
    m.lampMode=b;m.lampNext=0;m.lampLit=false;tickNpcLamp(m);saveNpcRoster();
    return say('NPC #'+m.id+' lantern: '+b+'.');
  }
  if(['crew','ore','woodtype','gatherfilter','produce','survey','area','quota','stock','base','bunk','give','take','return'].includes(cmd)){
    if(mode!=='survival'||m?.role!=='helper'||m.colony?.respawn||m.restorePending)return say('A live Survival helper is required.','error');
    const c=npcColony(m);
    if(cmd==='produce'){
      if(!validCraftProduct(b)||priority&&priority!=='once'||extra.length)
        return say('/npc produce <id> <item_id> [once]','error');
      const size=priority==='once'?npcBatchSize(b):0;
      if(priority==='once'&&(c.mode!=='craft'||!size))return say(portalThai()?'ใช้คำสั่งนี้กับสูตรที่ส่งเข้าหีบเท่านั้น':'A one-batch order needs a deliverable recipe and Craft mode.','error');
      const old=c.craftItem,survey=c.survey,oldGoal=c.deliveryGoal,oldTurn=c.haulTurn,oldPending=c.haulPending;
      const version=Math.max(Date.now(),(oldGoal?.version??0)+1,(m.goalVersion??0)+1);
      const goal=npcCraftGoal(oldGoal,old,b,c.mode,!!size,version),changed=goal!==oldGoal;
      if(changed){
        if(!validDeliveryGoal(goal))return say('Invalid delivery goal.','error');
        c.deliveryGoal=goal;delete c.haulTurn;c.haulPending=false;
      }
      c.craftItem=b;delete c.survey;
      if(!saveNpcRoster()){
        for(const [key,prior] of [['craftItem',old],['survey',survey],['deliveryGoal',oldGoal],['haulTurn',oldTurn],['haulPending',oldPending]]){
          if(prior===undefined)delete c[key];else c[key]=prior;
        }
        return say('Could not save the craft job.','error');
      }
      if(changed)m.goalVersion=version;
      if(m.colonyTask?.kind!=='clear-stock'){colonyAI.restart(m);m.colonyHarvestMiss=false;}
      return say(size?(portalThai()?'ส่งหนึ่งรอบ: '+size+' ชิ้น':'One batch ordered: '+size+' items.'):changed?(portalThai()?'เปลี่ยนสูตรและเริ่มนับยอดส่งใหม่':'Recipe changed. Counting deliveries from zero.'):(portalThai()?'บันทึกของที่จะคราฟแล้ว':'Craft target saved.'));
    }
    if(cmd==='survey'){
      if(b!=='reset'||priority||extra.length)return say('/npc survey <id> reset','error');
      delete c.survey;colonyAI.restart(m);m.colonyHarvestMiss=false;saveNpcRoster();
      return say(portalThai()?'เริ่มสำรวจใหม่แล้ว':'Work survey reset.');
    }
    if(cmd==='gatherfilter'){
      const list=b==='any'?null:b.split(',');
      if(priority||extra.length||list&&!validGatherList(list))return say('/npc gatherfilter <id> any|block_id,block_id','error');
      const {gatherList,woodTarget,oreTarget}=c;
      if(list)c.gatherList=list;else delete c.gatherList;
      delete c.woodTarget;delete c.oreTarget;
      if(!saveNpcRoster()){
        for(const [key,value] of Object.entries({gatherList,woodTarget,oreTarget}))if(value!==undefined)c[key]=value;else delete c[key];
        return say(portalThai()?'บันทึกรายการบล็อกไม่ได้':'Could not save the gathering list.','error');
      }
      delete c.survey;saveNpcRoster();
      if(!m.colonyTask||m.colonyTask.kind==='harvest'){colonyAI.restart(m);m.colonyHarvestMiss=false;}
      return say(portalThai()?'บันทึกบล็อกที่จะหาแล้ว':'Gather targets saved.');
    }
    if(cmd==='quota'){
      if(!/^(0|[1-9][0-9]{0,3})$/.test(b)||priority||extra.length)return say('/npc quota <id> 0–9999','error');
      const count=Number(b),old=c.deliveryGoal,oldVersion=m.goalVersion??0;
      const version=Math.max(Date.now(),(old?.version??0)+1,oldVersion+1);
      if(count){
        const goal={version,count};if(!validDeliveryGoal(goal))return say('Invalid delivery goal.','error');
        c.deliveryGoal=goal;
      }else delete c.deliveryGoal;
      if(!saveNpcRoster()){
        if(old)c.deliveryGoal=old;else delete c.deliveryGoal;
        return say(portalThai()?'บันทึกยอดส่งไม่ได้':'Could not save the delivery goal.','error');
      }
      m.goalVersion=version;
      if(m.colonyTask?.kind!=='clear-stock'){colonyAI.restart(m);m.colonyHarvestMiss=false;}
      return say(portalThai()?(count?'เริ่มนับยอดส่งรอบใหม่แล้ว':'กลับไปทำงานต่อเนื่อง'):(count?'New delivery goal started.':'Continuous work restored.'));
    }
    if(cmd==='area'){
      if(priority||extra.length)return say('/npc area <id> 4|8|12|24|clear','error');
      if(b==='clear')return setNpcWorkArea(m,null)?say(portalThai()?'ยกเลิกเขตงานแล้ว':'Work area cleared.'):say('Could not save the work area.','error');
      if(!['4','8','12','24'].includes(b)||!npcOpenDestination('area',m.id,b))return say('/npc area <id> 4|8|12|24|clear','error');
      return say(portalThai()?'เลือกพื้นตรงกลางเขตงาน':'Choose the center of the work area.');
    }
    if(cmd==='woodtype'){
      if(!validWoodTarget(b)||b!=='any'&&(!BLOCK_BY_ID.has(b)||!saplingForLog(b))||priority||extra.length)return say('/npc woodtype <id> any|<log_id>','error');
      const old=c.woodTarget;
      if(b==='any')delete c.woodTarget;else c.woodTarget=b;
      if(!saveNpcRoster()){
        if(old===undefined)delete c.woodTarget;else c.woodTarget=old;
        return say(portalThai()?'บันทึกชนิดไม้ไม่ได้':'Could not save the wood target.','error');
      }
      if(!m.colonyTask||m.colonyTask.kind==='harvest'&&m.colonyTask.resource==='wood'&&c.mode!=='ore'){
        colonyAI.restart(m);m.colonyHarvestMiss=false;
      }
      if(c.survey){delete c.survey;saveNpcRoster();}
      return say(portalThai()?'บันทึกชนิดไม้ที่จะเก็บแล้ว':'Wood target saved.');
    }
    if(cmd==='ore'){
      if(!validOreTarget(b)||priority||extra.length)return say('/npc ore <id> any|iron|coal|shard','error');
      const old=c.oreTarget;
      if(b==='any')delete c.oreTarget;else c.oreTarget=b;
      if(!saveNpcRoster()){
        if(old===undefined)delete c.oreTarget;else c.oreTarget=old;
        return say(portalThai()?'บันทึกชนิดแร่ไม่ได้':'Could not save the ore target.','error');
      }
      if(!m.colonyTask||m.colonyTask.kind==='harvest'&&m.colonyTask.resource==='ore'){
        colonyAI.restart(m);m.colonyHarvestMiss=false;
      }
      if(c.survey){delete c.survey;saveNpcRoster();}
      return say(portalThai()?'บันทึกชนิดแร่ที่จะขุดแล้ว':'Ore target saved.');
    }
    if(cmd==='crew'&&['off','wood','ore','both','craft'].includes(b)){
      npcFetch.stop(m,npcFetch.dropPoint(m));npcWork.stop(m,npcFetch.dropPoint(m));companionGoStop(m);npcPortalFollow.cancel(m);
      // A filter from the other tab must not disable the new order.
      if(c.gatherList&&(b==='wood'||b==='ore')&&!c.gatherList.some(id=>id.endsWith('_log')===(b==='wood')))delete c.gatherList;
      if(c.mode!==b)delete c.survey;m.colonyKind=null;m.colonyStreak=0;
      c.mode=b;c.returning=false;if(b==='off')delete c.haulTurn;m.wait=b==='off';colonyAI.restart(m);saveNpcRoster();
      return say(portalThai()?'บันทึกงานประจำแล้ว':'Work schedule saved.');
    }
    if(cmd==='return'&&c.home){
      npcFetch.stop(m,npcFetch.dropPoint(m));npcWork.stop(m,npcFetch.dropPoint(m));companionGoStop(m);npcPortalFollow.cancel(m);
      c.returning=true;m.wait=false;colonyAI.restart(m);saveNpcRoster();return say('Returning to base.');
    }
    if(['stock','base','bunk'].includes(cmd)){
      if(b==='clear'&&cmd!=='stock'){c[cmd==='base'?'home':'bed']=null;saveNpcRoster();return say('Marker cleared.');}
      if(cmd!=='stock'||(b==='off'||knownStockFilter(b))&&(!priority||validStockPriority(priority))&&!extra.length){
        npcOpenDestination({stock:'stock',base:'home',bunk:'bed'}[cmd],m.id,b,priority||undefined);return say('Choose the block in the world.');
      }
    }
    if(cmd==='give'||cmd==='take'){
      const index=cmd==='give'?selectedSlot:Number(b);
      const thai=portalThai(),issue=(en,th)=>say(thai?th:en,'error');
      if(cmd==='take'&&(!/^\d+$/.test(b)||index>=c.bag.length||!c.bag[index]))
        return issue('This slot is empty.','ช่องนี้ไม่มีของ');
      if(cmd==='give'&&!survival.slots[index])
        return issue('Select an item on your hotbar first.','เลือกของบนแถบลัดก่อน');
      if(Math.hypot(m.x-player.x,m.z-player.z)>5||Math.abs(m.y-player.y)>2||
         !mobSight(player.x,player.y+1,player.z,m.x,m.y+1,m.z))
        return issue('Move closer and make sure nothing is between you and the helper.','เข้าใกล้ผู้ช่วยและอย่าให้มีบล็อกกั้น');
      if(!survival.npcExchange(m.id,c.bag,cmd==='give',index,'stack'))return say(portalThai()?'ย้ายไม่ได้: ช่องว่างไม่พอ หรือผู้ช่วยไม่อยู่ใกล้':'Item unavailable, no room, or helper out of reach.','error');
      saveNpcRoster();return say(portalThai()?'ย้ายไอเทมแล้ว':'Items transferred.');
    }
    return say('/npc crew <id> off|wood|ore|both · stock <id> all|wood|mineral|match|off|exact:item_id [high|normal|low] · base <id> · bunk <id> · return <id>','error');
  }
  if(cmd==='status'&&m){
    const thai=portalThai(),t=m.colonyTask,target=t?.p??t?.destination;
    const activity=npcOverheadActivity(m,thai),context=[m.colony?.mode,t?.kind,t?.phase,target?npcCellKey(target):null,m.timberJob?'logs '+m.timberJob.rows.size+' / settling '+m.timberJob.pending:null,m.colonyIntent,m.colony?.gatherList?.slice(0,4).join(','),m.colony?.woodTarget,m.surveyProgress?.key,m.woodIssue,t?.q?'stand '+[t.q.x,t.q.y,t.q.z].map(Math.floor).join(','):null,m.woodRouteIssue].filter(Boolean).join(' / ');
    const reason=m.blocked==='path'?(thai?'กำลังหาทางใหม่':'looking for another route'):
      !world.loaded(Math.floor(m.x),Math.floor(m.z))?(thai?'รอพื้นที่โหลด':'waiting for terrain'):m.intent??'follow';
    return say('#'+m.id+' · HP '+(m.hp??20)+'/20 · '+activity+' · '+reason+(context?' ['+context+']':'')+' @ '+[m.x,m.y,m.z].map(Math.floor).join(','));
  }
  if(cmd==='gather')return runNpcCommand('/npc crew '+a+' '+b);
  if(cmd==='fetch'){
    if(mode!=='survival'||m?.role!=='helper')return say('Use /npc fetch <helper ID> [radius 4-14] in offline Survival.','error');
    const r=b?Number(b):10;
    if(!Number.isInteger(r)||r<4||r>14)return say('Fetch radius must be between 4 and 14 blocks.','error');
    if(m.portalTrail?.length||Math.hypot(m.x-player.x,m.z-player.z)>16||Math.abs(m.y-player.y)>7)return say('Call the helper closer before sending it to fetch.','error');
    if(m.goJob||m.workJob||!npcFetch.start(m,player,r,worldTime))return say('This helper already has a fetch job. Use /npc come '+m.id+' to cancel.','error');
    saveNpcRoster();return say('NPC #'+m.id+' is looking for one loose pile within '+r+' blocks.');
  }
  if(cmd==='terrain'&&m&&['on','off'].includes(b)){m.terrain=b==='on';m.editing=null;return say('NPC #'+m.id+' terrain edits '+b+' (never inside protected areas).');}
  if(m&&['wait','follow','come'].includes(cmd)){
    setNpcWaiting(m,cmd==='wait');saveNpcRoster();
    return say('NPC #'+m.id+(m.wait?' waiting at next safe footing.':' following again.'));
  }
  if(cmd==='skin'&&m){
    if(b==='file'){npcChooseFile(m,false);return say('Choose a local PNG skin.');}
    const choice=b==='current'?(wornSkin??{ref:DEFAULT_SKIN}):Object.hasOwn(SKIN_PRESETS,b)?{ref:b}:null;
    if(choice){void npcAppearance(m,m.modelFile,choice);return say('Loading NPC skin...');}
  }
  if(cmd==='model'&&m){
    if(b==='reset'){void npcAppearance(m,null,m.skin);return say('Returning to player model.');}
    if(!b||b==='file'){npcChooseFile(m,true);return say('Choose a local CPM or Blockbench model.');}
  }
  return say('/npc spawn helper|hunter|player | list | clear | debug on|off | wait <id> | follow <id> | come <id>|all | fetch <id> [radius] | gather <id> wood|ore | status <id> | lamp <id> auto|on|off | watch <id> on|off | track <id>|off | go <id> | rename <id> [name] | home [radius] | terrain <id> on|off | skin <id> file|current|wg1209|wg2233|wg308|wg831|wg1082 | model <id> file|reset');
}
const npcOverheadLayer=document.querySelector('#npc-overhead');
const npcOverheadNodes=new Map();
function npcOverheadActivity(m,thai){
  const say=(en,th)=>thai?th:en;
  const t=m.colonyTask,id=m.colonyIntent;
  const withItem=(en,th,item)=>say(en,th)+(item?' '+describeItem(item):'');
  if(m.escapeBlocked)return say('Getting unstuck','กำลังออกจากจุดติด');
  if(m.wait)return say('Waiting','รออยู่');
  if(m.colony?.returning)return say('Returning to base','กำลังกลับฐาน');
  if(m.goJob)return say('Going to marker','เดินไปจุดที่สั่ง');
  if(m.fetchJob)return say('Fetching an item','กำลังเก็บของ');
  if(m.portalTrail?.length)return say('Crossing a portal','กำลังผ่านประตูมิติ');
  if(m.workJob?.kind==='wood'&&m.workJob.phase==='settling'||id==='timber-settling'||t?.phase==='settling')return say('Waiting for logs to settle','รอไม้หยุดกลิ้ง');
  if(m.workJob?.kind==='wood'&&m.workJob.phase==='blocked'||id==='wood-blocked')return say('No safe angle to chop','ยังไม่มีมุมให้ตัดไม้');
  if(t?.kind==='harvest'){
    if(t.phase==='angle-hold')return say('Holding position','กำลังรอจังหวะตัด');
    if(t.phase==='reposition')return say('Finding a better angle','กำลังหามุมตัดไม้');
    if(t.localStone)return say('Mining stone for tools','ขุดหินทำเครื่องมือ');
    if(t.dig&&t.type?.endsWith('_ore'))return withItem('Mining','ขุด',t.type);
    if(t.dig)return say('Digging stairs','กำลังขุดทางลง');
    if(t.begin==null)return withItem(t.settledLog?'Moving around the log pile':'Going to',t.settledLog?'เดินอ้อมกองไม้':'เดินไป',t.type);
    return t.type?.endsWith('_log')?withItem('Chopping','ตัด',t.type):withItem('Gathering','เก็บ',t.type);
  }
  if(t?.kind==='loose-pickup')return withItem('Picking up','กำลังเก็บ',t.drop?.id);
  if(t?.kind==='craft')return withItem('Crafting','คราฟ',t.id);
  if(t?.kind==='take-supply')return say('Taking wood from chest','หยิบไม้จากหีบ');
  if(t?.kind==='haul')return withItem('Delivering','นำไปส่ง',t.id);
  if(t?.kind==='smelt')return say('Smelting','กำลังถลุง');
  if(t?.kind==='repair')return say('Repairing a tool','กำลังซ่อมเครื่องมือ');
  if(t?.kind==='place-station')return say('Placing a station','กำลังวางสถานี');
  if(id==='goal-done')return say('Order complete','ส่งครบแล้ว');
  if(id==='mine-exit')return say('Climbing out of the mine','เดินขึ้นจากเหมือง');
  if(id==='storage-busy')return say('Waiting for storage','รอหีบว่าง');
  if(id==='no-stock')return say('No assigned chest','ยังไม่ได้ตั้งหีบ');
  if(id==='wood'&&worldTime<(m.looseTimberBlockedUntil??0))return say('No clear angle on fallen logs','ยังไม่มีมุมตัดไม้ที่ล้ม');
  if(id==='pack-full')return say('Inventory full','กระเป๋าเต็ม');
  if(m.workJob?.kind==='wood'||id==='survey-wood'||id==='wood')return say('Looking for trees','กำลังหาต้นไม้');
  if(id==='timber-deferred')return say('Leaving unreachable logs for later','ข้ามท่อนไม้ที่ยังตัดไม่ได้ชั่วคราว');
  if(id==='protected-wood')return say('Trees are in a protected area','ต้นไม้อยู่ในเขตคุ้มครอง');
  if(id==='placed-wood')return say('Leaving player-built logs alone','ไม่ตัดไม้ที่ผู้เล่นวาง');
  if(id==='wood-empty'||id==='no-trees')return say('No matching wood nearby','ไม่พบไม้ชนิดที่สั่งใกล้ ๆ');
  if(id==='tool-wood')return say('Looking for tool wood','หาไม้ทำเครื่องมือ');
  if(m.workJob?.kind==='ore'||id==='survey-ore'||id==='ore')return say('Looking for ore','กำลังหาแร่');
  if(id==='tool-stone')return say('Looking for tool stone','หาหินทำเครื่องมือ');
  if(m.colony?.mode==='craft')return say('Looking for materials','กำลังหาวัตถุดิบ');
  if(m.colony?.mode&&m.colony.mode!=='off')return say('Surveying work area','กำลังสำรวจพื้นที่งาน');
  return say('Following','กำลังตาม');
}
function paintNpcOverhead(view,projection,ox,oz,eye,visible){
  if(!npcOverheadLayer)return;
  const enabled=started&&playing&&hudVisible&&!roomWorld&&!rigPick&&!liveWorldMenu()&&playerNpcs.length>0;
  if(npcOverheadLayer.hidden===enabled)npcOverheadLayer.hidden=!enabled;
  if(!enabled){if(!playerNpcs.length&&npcOverheadNodes.size){npcOverheadLayer.replaceChildren();npcOverheadNodes.clear();}return;}
  const shown=new Set(),thai=portalThai();
  const items=playerNpcs.filter(m=>m.role==='helper'&&!m.dead&&!m.restorePending&&!m.colony?.respawn&&
    Math.hypot(m.x-eye[0],m.y-eye[1],m.z-eye[2])<Math.min(24,gameOptions.values.entityDistance));
  items.sort((a,b)=>Math.hypot(a.x-eye[0],a.z-eye[2])-Math.hypot(b.x-eye[0],b.z-eye[2]));
  for(const m of items){
    if(shown.size>=8)break;
    if(!visible(m))continue;
    const y=m.y+2.15,p=projectName(view,projection,m.x-ox,y,m.z-oz);
    if(!p)continue;
    let rec=npcOverheadNodes.get(m);
    if(!rec){
      const tag=document.createElement('div'),name=document.createElement('strong'),activity=document.createElement('small');
      tag.className='npc-overhead-tag';tag.append(name,activity);tag.hidden=true;npcOverheadLayer.append(tag);
      npcOverheadNodes.set(m,rec={tag,name,activity,check:-1,sight:false});
    }
    if(worldTime>=rec.check){
      rec.check=worldTime+.2;rec.sight=mobSight(eye[0],eye[1],eye[2],m.x,m.y+1.75,m.z);
    }
    if(!rec.sight)continue;
    const name=m.name||((thai?'ผู้ช่วย':'Companion')+' #'+m.id),activity=npcOverheadActivity(m,thai);
    if(rec.name.textContent!==name)rec.name.textContent=name;
    if(rec.activity.textContent!==activity)rec.activity.textContent=activity;
    if(rec.tag.hidden)rec.tag.hidden=false;
    const at=p.map(x=>x.toFixed(2)+'%');
    if(rec.x!==at[0])rec.tag.style.left=rec.x=at[0];
    if(rec.y!==at[1])rec.tag.style.top=rec.y=at[1];
    shown.add(m);
  }
  for(const [m,rec] of npcOverheadNodes){
    if(!playerNpcs.includes(m)){rec.tag.remove();npcOverheadNodes.delete(m);}
    else if(!shown.has(m)&&!rec.tag.hidden)rec.tag.hidden=true;
  }
}
function drawPlayerNpcs(projection,view,ox,oz,eye,lighting,probe,visible,sky,equipmentLighting){
  if(roomWorld||!started||!playerNpcs.length)return;
  for(const m of playerNpcs){
    if(m.restorePending||m.colony?.respawn||Math.hypot(m.x-eye[0],m.y-eye[1],m.z-eye[2])>Math.min(96,gameOptions.values.entityDistance)||!visible(m))continue;
    const model=m.renderer??vanillaHand;if(!model)continue;
    const motion=m.motion,phase=m.gaitPhase,climbing=motion==='climb',walking=m.moving&&['walk','run'].includes(motion);
    const climbPose=climbing?wallGripPose({wall:true,phase,crest:false}):null;
    const swing=Math.max(0,Math.min(1,(worldTime-(m.swingAt??-10))/.35));
    const onGround=!['climb','swim','jump','fall'].includes(motion);
    const lantern=m.lampLit&&companionLampAllowed(m);
    const tool=m.colonyTool??(m.workJob?.pick&&m.workJob.begin!=null?(m.workJob.kind==='wood'?'stone_axe':'stone_pickaxe'):null);
    const actor={...m,x:m.x-ox,y:m.y+(m.navVisualY??0),z:m.z-oz,facingYaw:m.bodyYaw??m.yaw,poseHistory:m.history,
      headYaw:m.headYaw??0,headPitch:m.headPitch??0,pitch:m.headPitch??0,rightHolding:!!m.fetchJob?.carry||!!m.workJob?.cargo||!!tool,leftHolding:!!lantern,grounded:onGround,airPose:onGround?'idle':motion,sprinting:motion==='run',
      glideTilt:motion==='swim'?.95:0,armSwing:Math.sin(Math.PI*Math.sqrt(swing)),climbPose,...probe(m,null,null,true)};
    const amount=walking?motion==='run'?.94:.72:0;
    if(model.native){
      model.control(climbing?'idle':motion,-1,true,previewClock,phase/.6662,amount,actor.headYaw,actor.headPitch,actor.armSwing,0,
        model.hasLightInput?readCpmWorldLight(m,sky)?.value??0:0,true,actor.rightHolding,false,actor.leftHolding,0,swing,climbPose);
      model.sample?.(gameOptions.values.cpmPoseRate);
    }
    model.draw(projection,view,actor,previewClock,onGround&&!walking,walking,amount,lighting);
    if(tool&&heldRenderer){
      const pose=thirdHeldPose(actor,null,actor.armSwing,model.heldHand?.(false),false,tool,model.vanillaPose);
      if(pose)heldRenderer.draw(tool,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose));
    }
    if(lantern&&heldRenderer){
      const pose=thirdHeldPose(actor,null,0,model.heldHand?.(true),true,NPC_LAMP_ITEM,model.vanillaPose);
      if(pose)heldRenderer.draw(NPC_LAMP_ITEM,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose));
    }
  }
}
function drawNpcPaths(projection,view,ox,oz){
  if(!started||roomWorld||!playerNpcs.length)return;
  if(!npcDebug&&!npcGoAim&&!playerNpcs.some(m=>m.goJob))return;
  const points=[[],[],[],[],[],[],[],[],[],[]];
  const vertex=(out,p,dy=.12)=>out.push(p.x-ox,p.y+dy,p.z-oz);
  if(npcDebug)for(const m of playerNpcs){
    let prev=m;
    for(const q of m.route?.slice(m.index)??[]){
      const color=(q.action==='climb'||q.action==='mount')?1:q.action==='swim'?2:q.action==='jump'?3:m.intent==='trail'?4:m.intent==='yield'?5:m.intent==='portal'?6:m.intent==='fetch'?7:m.intent==='deliver'?8:m.intent==='go'?9:0,out=points[color];
      if(q.action==='jump'&&!m.segment){
        for(let i=0;i<6;i++)for(const t of [i/6,(i+1)/6])vertex(out,{x:prev.x+(q.x-prev.x)*t,y:prev.y+(q.y-prev.y)*t+Math.sin(t*Math.PI)*.83,z:prev.z+(q.z-prev.z)*t});
      }else{vertex(out,prev);vertex(out,q);}
      out.push(q.x-ox-.10,q.y+.12,q.z-oz,q.x-ox+.10,q.y+.12,q.z-oz,q.x-ox,q.y+.12,q.z-oz-.10,q.x-ox,q.y+.12,q.z-oz+.10);
      prev=q;
    }
    if(m.editing){vertex(points[3],m,.9);vertex(points[3],{x:m.editing.bx+.5,y:m.editing.by+.5,z:m.editing.bz+.5},0);}
  }
  const marks=[npcGoAim?.point,...playerNpcs.map(m=>m.goJob?.point)];
  for(const q of marks)if(q){
    const o=points[9],x=q.x-ox,z=q.z-oz,y=q.y+.045,r=.38;
    o.push(x-r,y,z-r,x+r,y,z-r,x+r,y,z-r,x+r,y,z+r,x+r,y,z+r,x-r,y,z+r,x-r,y,z+r,x-r,y,z-r,x-.16,y,z,x+.16,y,z,x,y,z-.16,x,y,z+.16);
  }
  if(points.every(p=>!p.length))return;
  const colors=[[.24,1,.48],[1,.73,.17],[.22,.77,1],[1,.38,.65],[.82,.47,1],[.2,1,.92],[.72,.57,1],[1,.59,.21],[1,.91,.38],[.50,.95,1]];
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,outlineBuffer);
  const attr=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),.91);
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  for(let i=0;i<points.length;i++)if(points[i].length){
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points[i]),gl.DYNAMIC_DRAW);
    gl.uniform3fv(gl.getUniformLocation(lineProgram,'uOutlineColor'),colors[i]);
    gl.drawArrays(gl.LINES,0,points[i].length/3);
  }
  gl.disable(gl.BLEND);gl.depthMask(true);gl.disableVertexAttribArray(attr);
}

const wardHud=document.querySelector('#torch-ward');
const shadeEdge=document.querySelector('#shade-edge'),shadeStatus=document.querySelector('#shade-status');
const shadeExposure=createShadeExposure();
let shadeEcho=null;
const damageCue=createDamageCue(document.querySelector('#damage-edge'));
let avatarHurtAt=-Infinity;
function avatarHurtAmount(now){
  const age=now-avatarHurtAt;
  if(age<0||age>=560)return 0;
  return reducedDamageMotion.matches?.60:.80*Math.min(1,(560-age)/300);
}
const locomotionCamera=createLocomotionCamera();
let skyRoom=null,roomSkySeconds=null;
const reducedDamageMotion=matchMedia('(prefers-reduced-motion: reduce)');
const bodyImpact=makeBodyImpact({reduced:()=>reducedDamageMotion.matches});
const damageCamera=createDamageCamera({reduced:()=>gameOptions.values.damageShake==='off'||gameOptions.values.damageShake==='auto'&&reducedDamageMotion.matches});
reducedDamageMotion.addEventListener?.('change',()=>damageCamera.clear());
let wildlifeParty=[];
const wildTerrainLoaded=(x,z)=>world.loaded(x,z)||!!roomWorld?.isHost&&wildlifeParty.some(p=>(x-p.x)**2+(z-p.z)**2<=(WILD_RADIUS+12)**2);
const wildBlock=(x,y,z)=>{if(world.loaded(x,z))return getBlock(x,y,z);const type=world.getMeshType(x,y,z);return type?{type}:null;};
const wildNav=createMobNavigation({
  barrier:mobPortalBarrier,
  loaded:wildTerrainLoaded,
  blocked:(x,y,z)=>mobBlocked(wildBlock(x,y,z)),
  hazard:(x,y,z)=>mobTerrainMalus(wildBlock(x,y,z)),
  support:(x,y,z)=>{const b=wildBlock(x,y,z);return solidBlock(b)&&!isChest(b.type)&&!isDoor(b.type)&&b.type!=='magma_block'&&!/log|leav|needles|cactus/.test(b.type);},
});
const wildlife=createWildlife({navigation:wildNav,ground:wildlifeGround,spawnGround:wildlifeSpawnGround,prepareGround:(x,z,y,s)=>wildlifeSpawnGround(x,z,y,s,true),biome:(x,z)=>biomeAt(x,z,profile),loaded:wildTerrainLoaded,
  seed:()=>{let h=0;for(const ch of String(activeWorld?.seed??''))h=Math.imul(h,31)+ch.charCodeAt(0)|0;return h;}});
let currentMob=null,currentWild=null;
const lifeHud=document.querySelector('#life-hud'),lifeFill=lifeHud.querySelector('i'),lifeValue=lifeHud.querySelector('strong');
const foodHud=document.querySelector('#food-hud'),foodTrack=foodHud.querySelector('b'),foodFill=foodTrack.querySelector('i'),foodValue=foodHud.querySelector('strong');
const WILDBERRY_FOOD=4;
let lastFood=-1,lastBuffer=-1,lastFoodHeld=false,lastFoodThai=false;
const deathPanel=document.querySelector('#death-panel'),deathReason=document.querySelector('#death-reason');
const respawnButton=document.querySelector('#respawn-button');
const isDead=()=>mode==='survival'&&vitals.dead;
const signText=makeSignText(),signSaveKey=()=>worldSlotKey(SIGN_KEYS[mode]);
const worldKey=()=>worldSlotKey(mode==='survival'?SURVIVAL_WORLD:STORAGE_KEY);
const HOTBAR_STORAGE_KEY = 'minecraft-java-26.3-web-spike-hotbar-v1';
const FOG_COLOR = [0.66, 0.83, 0.85];
const TEXTURE_NAMES=[...BLOCK_TEXTURE_NAMES,...CONNECTED_GLASS_TILES];
const placeableBlock=id=>id!==FRACTURE_ORE&&id!=='bedrock'&&!BLOCK_BY_ID.get(id)?.fluid&&BLOCK_BY_ID.has(id)&&(!BLOCK_BY_ID.get(id).plant||BLOCK_BY_ID.get(id).placeable);
const solidBlock=block=>!!block&&!isLadder(block.type)&&!BLOCK_BY_ID.get(block.type)?.plant&&!BLOCK_BY_ID.get(block.type)?.fluid;
const NON_BLOCK_NAMES={...MASONRY_ITEMS,...DYE_NAMES,...GEAR_NAMES,[HOOK_ITEM]:'Grappling Hook',leaf_fiber:'Plant Fiber',warp_coin:'Warp Coin',[RIG_SELECTOR]:'Vehicle Selector',echo_shard:'Echo Shard',[FRACTURE_DROP]:'Fractured Shard',stone_sword:'Stone Sword',iron_sword:'Iron Sword',wooden_axe:'Wooden Axe',stone_axe:'Stone Axe',iron_axe:'Iron Axe',wooden_shovel:'Wooden Shovel',stone_shovel:'Stone Shovel',iron_shovel:'Iron Shovel',shears:'Shears',bucket:'Bucket',water_bucket:'Water Bucket',lava_bucket:'Lava Bucket',berry_seed:'Berry Seeds',wooden_hoe:'Wooden Hoe',coal:'Coal',charcoal:'Charcoal',raw_iron:'Raw Iron',iron_ingot:'Iron Ingot',iron_pickaxe:'Iron Pickaxe',wildberry:'Wildberries',stick:'Stick',wooden_pickaxe:'Wooden Pickaxe',stone_pickaxe:'Stone Pickaxe'};
const armorHud=document.querySelector("#armor-hud");
let fieldSurveyCache=null;
const inventoryBlock=id=>{const item=buildingItem(furnitureInventoryBlock(rigPart(id)));return BLOCK_BY_ID.get(item)?.legacyWindow?'glass_pane':item;};
const isKnownItem=id=>(BLOCK_BY_ID.has(id)&&!BLOCK_BY_ID.get(id).internal)||Object.hasOwn(NON_BLOCK_NAMES,id)||Boolean(armorItem(id));
const offhandHud=document.querySelector('#offhand-hud');
const describeItem=id=>BLOCK_BY_ID.get(id)?.name??NON_BLOCK_NAMES[id]??armorItem(id)?.name??id;
const selectedItem=()=>mode==='survival'?survival.slots[selectedSlot]?.id:hotbarBlocks[selectedSlot];
const selectedVisual=()=>!emptyHand&&selectedItem();
const offhandItem=()=>mode==='survival'?survival.offhandId:null;
const workingItem=()=>!emptyHand&&(mode!=='survival'||!gearWornOut(survival.slots[selectedSlot]))?selectedItem()??null:null;
const workingOffhand=()=>mode==='survival'&&!gearWornOut(survival.offhand)?offhandItem():null;
const carriesWeapon=()=>swordPower(workingItem())||launcher(workingItem())||meleeGear(workingItem());
const survivalPanel=document.querySelector('#survival-inventory');
const fieldControls=document.querySelector('#field-controls'),lockToggle=fieldControls.querySelector('[data-lock-mode]');
let packLockMode=false,storageMark=null,lineDrag=null,lineDrawKey='';
const lineHud=document.querySelector('#line-guide-hud');
const storageSearch=bindStorageSearch(document.querySelector('#storage-search'),{
  nearby:()=>mode==='survival'&&!roomWorld?world.craftingChestsNear(Math.floor(player.x),Math.floor(player.y),Math.floor(player.z)):[],
  read:id=>survival.chestSlots(id),describe:describeItem,
  locate:row=>{
    if(mode!=='survival'||roomWorld||!isChest(world.getMeshType(row.x,row.y,row.z)))return;
    closeInventory(true);storageMark={row,until:performance.now()+9000,worldId:activeWorld?.id??null};
    showToast('Storage marked / X '+row.x+' Y '+row.y+' Z '+row.z);
  }
});
lockToggle.onclick=()=>{packLockMode=!packLockMode;lockToggle.setAttribute('aria-pressed',String(packLockMode));};
function slotLockInput(event,apply){
  if(mode!=='survival'||!(pressed.has('PackLock')||event.altKey&&keyBindings().packLock==='AltLeft')&&!packLockMode||event.button!==0&&event.type!=='click')return;
  const button=event.target.closest?.('[data-sv-kind=pack],[data-store-key^=pack],[data-forge-slot^="bag:"]');
  if(!button)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(!apply)return;
  const index=Number(button.dataset.svIndex??button.dataset.storeKey?.slice(4)??button.dataset.forgeSlot?.slice(4));
  if(!survival.toggleSlotLock(index))return;
  if(chestSelection)chestMenu?.paint();
  if(furnaceSelection)paintFurnace();
}
ui.inventory.addEventListener('pointerdown',e=>slotLockInput(e,false),true);
ui.inventory.addEventListener('click',e=>slotLockInput(e,true),true);
const furnacePanel=document.querySelector('#furnace-panel');
let furnaceMenu;
let furnaceSelection=null,chestSelection=null,tableSelection=null,chestMenu=null,drawCraftLinks=null,chestStockAnchor=null;
const chestPanel=document.querySelector('#chest-panel');
const newInventory=()=>createSurvivalInventory({onChestMove:localChestMove,storage:survivalStorage,chestAllows:manualStockAllowed,utility:skill,craftPreview:(recipe,batches)=>skillActivityXP(craftXPFor(recipe,batches)),linkedChests:()=>{
  if(platformStation||roomWorld&&!roomWorld.isHost||!tableSelection||stationItem(world.getMeshType(...tableSelection))!=='crafting_table')return [];
  return world.craftingChestsNear(...tableSelection).map(c=>c.id);
},craftBonus:match=>craftSkillPlan(match,skill,Math.random,skillBonus),crafted:(r,batches)=>{
  foley.play('craft',r.id,Math.min(1, .61 + Math.log2(Math.max(1,batches??1))*.1));
  if(mode==='survival'&&!r.recovery&&!r.refinish)craftActivity(r,batches);
},describeItem,drawIcon:drawItemIcon,iconSource:itemIconSource,blockIcon:isBlockThumbnail,onDrop:throwFromMenu,onPin:()=>paintPinnedRecipe(),onChange:()=>{if(mode==='survival'){makeHotbar();paintArmor();storageSearch.refresh();paintPinnedRecipe();}}});
let survival=newInventory();
const gameOptions=createGameOptions({
  roomActive:()=>!!roomWorld,
  roomGuest:()=>!!roomWorld&&!roomWorld.isHost,
  clearInput(){stopFieldVoice();cancelThrow();pressed.clear();mouseDragging=false;flightTap.reset();},
  onChange(values,key){
    if(key==='bindings'){paintKeyboardMode();paintBindLabels();}
    if(key==='debrisQuality'){if(values.debrisQuality==='off'){fragments.clear();worldFlames.points.length=0;viewFlames.points.length=0;}flameCache={key:'',until:0,rows:[]};}
    if(key==='damageShake')damageCamera.clear();
    if(!roomWorld||roomWorld.isHost)if(key==='nightCreatures'&&!values.nightCreatures&&nightAt(dayClock.seconds)||key==='dayCreatures'&&!values.dayCreatures&&!nightAt(dayClock.seconds)){mobs.reset();drawGloam?.clear?.();artCorpses.length=0;currentMob=null;wardHud.hidden=true;}
    if(key==='lighting'){lightingEnabled=values.lighting;sunShadow?.setEnabled(lightingEnabled);}
    if(key==='renderDistance')lastChunkWindow='';
    if(key==='renderScale')dynamicResolution.reset();
  }
});
const ATLAS_COLUMNS = 8;
const DEFAULT_HOTBAR = ['grass', 'dirt', 'stone', 'cobble', 'oak_log', 'oak_planks', 'poplar_planks', 'red_leaves','crafting_table'];
const hotbarBlocks = [...DEFAULT_HOTBAR];
const ICON_TILES=[...Object.keys(NON_BLOCK_NAMES),...ARMOR.map(x=>x.id)];
for(const id of ICON_TILES)TEXTURE_NAMES.push('item:'+id);
TEXTURE_NAMES.push(...terrainVariantNames(TEXTURE_NAMES));
const textureIndex=new Map(TEXTURE_NAMES.map((name,index)=>[name,index]));
const atlasCoordinates=new Map();
const ART_BASE_ROWS=Math.ceil(TEXTURE_NAMES.length/ATLAS_COLUMNS);
let atlasRows=ART_BASE_ROWS;
const FACE_LIST = [
  { name: 'right', delta: [1, 0, 0], shade: 0.82, corners: [[1,0,1],[1,0,0],[1,1,0],[1,1,1]] },
  { name: 'left', delta: [-1, 0, 0], shade: 0.74, corners: [[0,0,0],[0,0,1],[0,1,1],[0,1,0]] },
  { name: 'front', delta: [0, 0, 1], shade: 0.88, corners: [[1,0,1],[0,0,1],[0,1,1],[1,1,1]] },
  { name: 'back', delta: [0, 0, -1], shade: 0.78, corners: [[0,0,0],[1,0,0],[1,1,0],[0,1,0]] },
  { name: 'top', delta: [0, 1, 0], shade: 1.0, corners: [[0,1,0],[0,1,1],[1,1,1],[1,1,0]] },
  { name: 'bottom', delta: [0, -1, 0], shade: 0.58, corners: [[0,0,1],[0,0,0],[1,0,0],[1,0,1]] },
];
const FIXTURE_NORMALS=[[0,1,2,3],[2,3,1,0],[1,0,3,2],[3,2,0,1]];
function opaqueFullGlassNeighbor(id){
  const m=BLOCK_BY_ID.get(id),art=customAssetModels.get(id);
  return !!m&&!m.cutout&&!m.plant&&!m.partial&&!m.fluid&&(!art?.world||art.fullCube);
}
function glassContactNeighbor(id,against){
  if(opaqueFullGlassNeighbor(against)||isFullGlass(id)&&isFullGlass(against))return GLASS_FULL;
  if(isWindowItem(fixtureItem(id))&&isWindowItem(fixtureItem(against)))return worldFurnitureBounds(against);
  return null;
}
function rigGlassFaceMask(v,cell){
  if(!v?.assembled||!cell||!cell.waterPane&&!isFullGlass(cell.id))return 0;
  const a=cell.bounds??GLASS_FULL,rotation=FIXTURE_NORMALS[cell.dir??0];
  let mask=0;
  for(let j=0;j<6;j++){
    const d=FACE_LIST[j>=4?j:rotation[j]].delta;
    const n=vehicleCellType(v,cell.x+d[0],cell.y+d[1],cell.z+d[2]);
    if(glassContactFace(a,d,v.marine&&hatchInfo(n)?GLASS_FULL:glassContactNeighbor(cell.id,n)))mask|=1<<j;
  }
  return mask;
}
const UV_CORNERS = [[0,1],[1,1],[1,0],[0,0]];
const normalFaceUV=[0,1,2,3];
const pressed = new Set();
const heldKeyboard=new Map();
function holdKeyboard(event,code,action=code){
  heldKeyboard.set(event.code,{code,action});
  pressed.add(code);
}
const automaticDoors=createAutomaticDoors();
let nextAutoDoorTick=0,autoPlayerSince=new Map();
const chestLids=new Map(), chestModelParts=new Map();
let activeChestLids=[];

const remoteStationDisplays=new Map(),lastChestTrays=new Map(),stationDisplayBuffers=new Map(),peerChestDisplays=new Map(),peerCraftDisplays=new Map();
let guestCraftDisplayKey='',guestCraftDisplayAt=0,localChestDisplayAt=0,localChestDisplaySlots=[];
const chestLidKey=(x,y,z,v)=> (v?'vehicle/':'chest/')+platformKey(x,y,z);
function stationDisplayWorld(v,x,y,z){
  return v?(v.assembled?vehicleOrigin(v,x,y,z):[v.x+x-2.5,v.y+y,v.z+z-1.5]):[x,y,z];
}
function displayVehicle(rev){
  return rev===null?null:platformDemo?.roomRevision===rev?platformDemo:false;
}
function stationDisplayRecord(row,v=displayVehicle(row[4])){
  if(v===false)return null;
  const [kind,x,y,z]=row,get=v?(...p)=>vehicleCellType(v,...p):world.getMeshType;
  const id=get(x,y,z);
  if(kind==='chest'?(!isChest(id)||get(x,y+1,z)&&solidBlock({type:get(x,y+1,z)})||
    cubeVisualIds.has('chest')||customAssetModels.has('chest')):stationItem(id)!=='crafting_table')return null;
  return {row,v,id,dir:stationInfo(id)?.dir??0};
}
function localStationRows(now){
  if(!started||ui.inventory.hidden)return [];
  const rows=[];
  if(chestSelection||guestStation?.kind==='chest'&&guestStation.state){
    if(now>=localChestDisplayAt){
      localChestDisplayAt=now+90;
      localChestDisplaySlots=chestSelection?stationBag().chestSlots(chestSelection):guestStation.state.slots;
    }
    for(const key of activeChestLids){
      const m=chestLids.get(key);if(!m)continue;
      const row=['chest',m.x,m.y,m.z,m.vessel?.roomRevision??null,displayIds('chest',localChestDisplaySlots,m.slotGroup*27)];
      const rec=stationDisplayRecord(row,m.vessel);if(rec)rows.push(rec);
    }
  }else if(tableSelection){
    const row=['craft',...tableSelection,platformStation?.roomRevision??null,displayIds('craft',stationBag().getGrid(3)??[])];
    const rec=stationDisplayRecord(row,platformStation);if(rec)rows.push(rec);
  }
  return rows;
}
function clearStationDisplays(){
  remoteStationDisplays.clear();lastChestTrays.clear();peerChestDisplays.clear();peerCraftDisplays.clear();
  for(const b of stationDisplayBuffers.values())b.renderer.freeBaked(b.mesh);
  stationDisplayBuffers.clear();guestCraftDisplayKey='';guestCraftDisplayAt=localChestDisplayAt=0;localChestDisplaySlots=[];
}
function receiveStationDisplays(rows,now=performance.now()){
  const next=new Map();
  for(const row of rows){
    // Wait for the block or hull to arrive before attaching display geometry.
    if(!isStationDisplay(row)||row[5].some(id=>id&&!isKnownItem(id)))continue;
    next.set(displayKey(row),row);
  }
  for(const [key,row] of remoteStationDisplays){
    if(row[0]!=='chest'||next.has(key))continue;
    const v=displayVehicle(row[4]);if(v===false)continue;
    const lid=chestLidKey(row[1],row[2],row[3],v),m=chestLids.get(lid);
    if(m?.observed&&!activeChestLids.includes(lid))Object.assign(m,retargetChestLid(m,false,now));
  }
  remoteStationDisplays.clear();for(const [key,row] of next)remoteStationDisplays.set(key,row);
}
function drawStationDisplays(now,projection,view,ox,oz,eye,lighting,lightAt){
  if(!heldRenderer)return;
  const records=new Map();
  for(const rec of localStationRows(now))records.set(displayKey(rec.row),rec);
  for(const [key,row] of remoteStationDisplays){
    if(records.has(key))continue;
    const rec=stationDisplayRecord(row);if(!rec)continue;
    records.set(key,rec);
    if(row[0]==='chest'){
      const [kind,x,y,z]=row,lid=chestLidKey(x,y,z,rec.v),m=chestLids.get(lid);
      if(!m||m.observed&&m.to===0)chestLids.set(lid,{...retargetChestLid(m,true,now),x,y,z,id:rec.id,vessel:rec.v,observed:true});
    }
  }
  for(const [key,rec] of records)if(rec.row[0]==='chest')lastChestTrays.set(key,rec);
  for(const [key,rec] of lastChestTrays){
    if(records.has(key))continue;
    const {v,row}=rec,m=chestLids.get(chestLidKey(row[1],row[2],row[3],v));
    if(m?.to===0&&chestLidFraction(m,now)>.014)records.set(key,rec);
    else lastChestTrays.delete(key);
  }
  for(const [key,rec] of records){
    const {v,row,dir}=rec,[kind,x,y,z,,ids]=row,pos=stationDisplayWorld(v,x,y,z);
    if(Math.hypot(pos[0]+.5-eye[0],pos[1]+.5-eye[1],pos[2]+.5-eye[2])>STATION_VIEW_DISTANCE)continue;
    if(kind==='chest'){
      const m=chestLids.get(chestLidKey(x,y,z,v));
      if(!m||chestLidFraction(m,now)<.014)continue;
    }else if(!ids.some(Boolean))continue;
    const stamp=dir+'/'+ids.join(',');
    let baked=stationDisplayBuffers.get(key);
    if(!baked||baked.stamp!==stamp||baked.atlas!==atlasTexture||baked.renderer!==heldRenderer){
      if(baked)baked.renderer.freeBaked(baked.mesh);
      const data=stationDisplayMesh(kind,ids,dir,tileCoordinates,id=>textureIndex.has('item:'+id)?'item:'+id:textureForFace(id,'top'),id=>{
        const block=BLOCK_BY_ID.get(id);
        if(!block||block.plant||block.fluid||block.internal||block.partial&&!cubeVisualIds.has(id))return null;
        return FACE_LIST.map(face=>({...face,tile:textureForFace(id,face.name)}));
      });
      baked={stamp,atlas:atlasTexture,renderer:heldRenderer,mesh:heldRenderer.bake('stone',data)};
      stationDisplayBuffers.set(key,baked);
    }
    const basis=v?.assembled?[[1,0,0],[0,1,0],[0,0,1]].flatMap(([a,b,c])=>[...vehicleOrigin(v,x+a,y+b,z+c).map((n,i)=>n-pos[i]),0]):[1,0,0,0,0,1,0,0,0,0,1,0];
    const pose=new Float32Array([...basis,pos[0]-ox,pos[1],pos[2]-oz,1]);
    let drawLight=lighting,sample=pose;
    if(kind==='craft'){
      // Probe the air over the tabletop, not the opaque cube below the recipe.
      sample=pose.slice();
      for(let axis=0;axis<3;axis++)sample[12+axis]+=pose[axis]*.5+pose[4+axis]*.98+pose[8+axis]*.5;
      drawLight=null; // Flat recipe icons must not shadow themselves against the table.
    }
    const lit=lightAt(sample);
    if(kind==='craft'&&lit.ambientLight)lit.ambientLight=lit.ambientLight.map((v,i)=>Math.max(v,[.74,.74,.76][i]));
    heldRenderer.draw('stone',projection,view,pose,atlasTexture,drawLight,lit,0,false,null,0,baked.mesh);
  }
  for(const [key,baked] of stationDisplayBuffers)if(!records.has(key)){
    baked.renderer.freeBaked(baked.mesh);stationDisplayBuffers.delete(key);
  }
}
function rememberCraftDisplay(peer,row){
  if(!row){peerCraftDisplays.delete(peer.id);return;}
  if(!isStationDisplay(row,'craft')||row[5].some(id=>id&&!isKnownItem(id)))return;
  const rec=stationDisplayRecord(row);
  if(!rec||!peer.pose||rec.v&&!roomCoreAccess?.mayDrive(peer.id,rec.v.markerOrigin))return;
  const pos=stationDisplayWorld(rec.v,row[1]+.5,row[2]+.55,row[3]+.5);
  if(Math.hypot(pos[0]-peer.pose.x,pos[1]-(peer.pose.y+1.48),pos[2]-peer.pose.z)>7.15)return;
  if(!rec.v){
    if(!roomCoreAccess?.can(peer.id,row[1],row[2],row[3]))return;
    const eye=[peer.pose.x,peer.pose.y+1.48,peer.pose.z],delta=pos.map((n,i)=>n-eye[i]);
    const d=Math.max(.001,Math.hypot(...delta));
    const target=castBlockRay(d+.2,eye,delta.map(n=>n/d));
    if(target?.x!==row[1]||target.y!==row[2]||target.z!==row[3])return;
  }
  peerCraftDisplays.set(peer.id,{row,until:performance.now()+3500});
}
function visibleStationRows(rows,viewer){
  if(!viewer)return [];
  return rows.filter(row=>{
    const v=displayVehicle(row[4]);if(v===false)return false;
    const pos=stationDisplayWorld(v,row[1]+.5,row[2]+.55,row[3]+.5);
    const eye=[viewer.x,viewer.y+1.48,viewer.z],delta=pos.map((n,i)=>n-eye[i]);
    const d=Math.hypot(...delta);
    if(d>STATION_VIEW_DISTANCE)return false;
    if(d<.001)return true;
    const hit=castBlockRay(d+.05,eye,delta.map(n=>n/d));
    return !hit||(!v&&hit.x===row[1]&&hit.y===row[2]&&hit.z===row[3]);
  }).slice(0,STATION_VIEW_LIMIT);
}
function tickStationDisplays(now){
  if(roomWorld.isHost){
    const local=localStationRows(now).filter(r=>!r.v||r.v.roomRevision).map(r=>r.row);
    const others=[];
    for(const [playerId,p] of peerChestDisplays){
      if(!chestViewers.owns(p.keys,playerId)||p.rev!==null&&displayVehicle(p.rev)===false){peerChestDisplays.delete(playerId);continue;}
      const items=survival.chestSlots(p.keys);
      p.cells.forEach(([x,y,z],i)=>{
        const row=['chest',x,y,z,p.rev,displayIds('chest',items,i*27)];if(stationDisplayRecord(row))others.push(row);
      });
    }
    for(const [id,p] of peerCraftDisplays){
      if(p.until<=now||!stationDisplayRecord(p.row)){peerCraftDisplays.delete(id);continue;}
      others.push(p.row);
    }
    receiveStationDisplays(visibleStationRows(others,player),now);
    const combined=[...new Map([...local,...others].map(row=>[displayKey(row),row])).values()];
    roomWorld.sendStationDisplays(viewer=>visibleStationRows(combined,viewer));
  }else{
    const row=mode==='survival'||platformStation?.roomRevision?localStationRows(now).find(r=>r.row[0]==='craft'&&(!r.v||r.v.roomRevision))?.row??null:null;
    const key=JSON.stringify(row);
    if(key!==guestCraftDisplayKey||row&&now>=guestCraftDisplayAt){
      if(roomWorld.sendCraftDisplay(row)){guestCraftDisplayKey=key;guestCraftDisplayAt=now+1200;}
    }
  }
}
const chestRenderKey=(part,mask)=>'chest-render/'+part+'/'+mask;
function builtInChestParts(mask){
  if(!chestModelParts.has(mask))chestModelParts.set(mask,
    splitChestBoxes(furnitureMesh('chest',mask).boxes,face=>textureForFace('chest',face)));
  return chestModelParts.get(mask);
}
function renderedChestPart(id){
  if(!id.startsWith('chest-render/'))return null;
  const [,part,raw]=id.split('/'),mask=Number(raw);
  if(part==='closed')return furnitureMesh('chest',mask);
  const built=builtInChestParts(mask);
  return {boxes:part==='lid'?[built.lid]:built.body};
}
function startChestLids(cells,vessel=null){
  const now=performance.now(),read=vessel?(x,y,z)=>vessel.blocks.get(platformKey(x,y,z))?.id:world.getMeshType;
  stopChestLids(false);
  localChestDisplayAt=0;
  for(const [slotGroup,[x,y,z]] of cells.entries()){
    const id=read(x,y,z),above=read(x,y+1,z);
    // Stacked independent chests still need physical clearance to lift the lid.
    if(!isChest(id)||(above&&solidBlock({type:above})))continue;
    const key=(vessel?'vehicle/':'chest/')+platformKey(x,y,z);
    const old=chestLids.get(key);
    chestLids.set(key,{...retargetChestLid(old?.vessel===vessel?old:null,true,now),x,y,z,id,vessel,slotGroup});
    activeChestLids.push(key);
  }
  foley.play('chest_open','chest',.88);
}
let chestMenuSound=false;
function stopChestLids(sound=true){
  const now=performance.now();
  for(const key of activeChestLids){
    const row=chestLids.get(key);
    if(row)Object.assign(row,retargetChestLid(row,false,now));
  }
  activeChestLids=[];
  if(sound&&chestMenuSound)foley.play('chest_close','chest',.85);
  chestMenuSound=false;
}
const doorSwings=new Map(),movingDoorBuffers=new Map(),noActiveDoorSwings=new Map();
function observeDoorSwing(x,y,z,id,old){
  const before=doorPart(old),after=doorPart(id);
  const part=after??before;
  if(!part)return;
  const anchor=part.half==='top'?y-1:y,key=doorMotionKey(x,anchor,z);
  if(!after||!before||before.item!==after.item||before.dir!==after.dir||before.half!==after.half){doorSwings.delete(key);return;}
  if(part.half==='top'||before.open===after.open)return;
  const chunk=world.chunks.get(chunkCoord(x)+','+chunkCoord(z));
  if(!chunk?.meshReady||!chunk.doorBands?.has(key))return;
  const now=performance.now(),motion=startDoorSwing(doorSwings.get(key)??before.open,after.open,now);
  doorSwings.set(key,{...motion,x,y,z,dir:after.dir});
}
function prepareDoorSwings(now){
  if(!doorSwings.size&&!movingDoorBuffers.size&&!chestLids.size)return noActiveDoorSwings;
  const output=new Map();
  for(const [key,m] of doorSwings){
    const c=world.chunks.get(chunkCoord(m.x)+','+chunkCoord(m.z));
    const bands=c?.doorBands?.get(key);
    if(!bands?.length){doorSwings.delete(key);continue;}
    const fraction=doorFraction(m,now);
    if(fraction===m.to&&bands.every(b=>b.open===Boolean(m.to))){doorSwings.delete(key);continue;}
    let row=output.get(c);
    if(!row){row={bands:[],vertices:[]};output.set(c,row);}
    const [px,pz]=doorHinge(m.x-c.originX,m.z-c.originZ,m.dir);
    for(const b of bands){
      row.bands.push(b);addSwungDoor(row.vertices,b.vertices,px,pz,fraction-Number(b.open));
    }
  }
  let npcClosed=false;
  for(const [key,m] of chestLids){
    if(m.npcUntil&&now>=m.npcUntil){
      delete m.npcUntil;
      Object.assign(m,retargetChestLid(m,false,now));
      if(!npcClosed&&Math.hypot(m.x-player.x,m.z-player.z)<18){foley.play('chest_close','chest',.5);npcClosed=true;}
    }
    const fraction=chestLidFraction(m,now);
    if(m.to===0&&fraction===0){chestLids.delete(key);continue;}
    if(m.vessel){
      if(m.vessel!==platformDemo||m.vessel.blocks.get(platformKey(m.x,m.y,m.z))?.id!==m.id)chestLids.delete(key);
      continue;
    }
    if(world.getMeshType(m.x,m.y,m.z)!==m.id){chestLids.delete(key);continue;}
    const c=world.chunks.get(chunkCoord(m.x)+','+chunkCoord(m.z));
    const bands=c?.doorBands?.get(key);
    if(!c?.meshReady||!bands?.length||fraction<=0)continue;
    let row=output.get(c);
    if(!row){row={bands:[],vertices:[]};output.set(c,row);}
    for(const b of bands){
      row.bands.push(b);
      addChestLid(row.vertices,b.vertices,m.x-c.originX,m.y,m.z-c.originZ,b.dir,fraction,b.hingeY);
    }
  }
  for(const [c,b] of movingDoorBuffers)if(!output.has(c)){releaseWorldBuffer(b);movingDoorBuffers.delete(c);}
  for(const [c,row] of output){
    row.bands.sort((a,b)=>a.first-b.first);
    row.buffer=movingDoorBuffers.get(c)??gl.createBuffer();movingDoorBuffers.set(c,row.buffer);
    row.count=row.vertices.length/10;
    gl.bindBuffer(gl.ARRAY_BUFFER,row.buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(row.vertices),gl.DYNAMIC_DRAW);
  }
  return output;
}
const portalNoLights=new Float32Array(12);
let portalRenderer=null,portalWarm=null,portalCooldown=0,portalBlockedHint=0,portalHandoffUntil=0,portalBridgeUntil=0,portalLoadTurn=0;
const portalNeighborhoods=new Map(),portalSlots=[null,null,null],portalStreamKeys=new Set();
const portalItemTravel=new WeakMap(),portalHeldChunks=new Map();
const portalIndex=makePortalIndex((x,y,z)=>{
  const edit=world.getEdit(x,y,z);
  // Structural edits remain readable even if a distant gate's chunks have retired.
  return edit?edit.type:world.getMeshType(x,y,z);
});
const portalSlot=()=>worldSlotKey(WORLD_SAVE_FIELDS[mode+'Portals']);
const portalThai=()=>document.documentElement.lang==='th';
const localPortals=()=>started&&!roomWorld&&!inRoomSave()&&!titlePanorama;
function linkedPortalRay(origin,dir,limit){
  return portalIndex.size&&localPortals()?portalRay(portalIndex,origin,dir,limit):null;
}
function portalSeparates(from,to){
  return portalIndex.size&&localPortals()&&!!portalSegment(portalIndex,from,to);
}
function mobPortalBarrier(x,y,z,nx,nz,spec){
  if(!portalIndex.size||!localPortals())return false;
  const h=Math.min(.85,spec.height*.6);
  return !!portalSegment(portalIndex,[x,y+h,z],[nx,y+h,nz]);
}
function holdPortalCell(x,z,until){
  const cx=chunkCoord(x),cz=chunkCoord(z),key=cx+','+cz;
  if((portalHeldChunks.get(key)??0)<until){
    portalHeldChunks.delete(key);portalHeldChunks.set(key,until);
    if(portalHeldChunks.size>24)portalHeldChunks.delete(portalHeldChunks.keys().next().value);
  }
  if(!world.loaded(Math.floor(x),Math.floor(z)))world.ensure(cx,cz);
}
function holdPortalItemArea(x,z,until){
  for(const dx of [-.9,.9])for(const dz of [-.9,.9])holdPortalCell(x+dx,z+dz,until);
}
function stepAwayPortalItem(d){
  const info=portalItemTravel.get(d),now=performance.now();
  if(!localPortals())return false;
  if(portalStreamKeys.has(chunkCoord(d.x)+','+chunkCoord(d.z)))return true;
  if(!info||now>info.until)return false;
  holdPortalItemArea(d.x,d.z,now+400);
  return true;
}
function stepLoosePortalItem(d,from,to,r,hits){
  if(!localPortals()||!portalIndex.size)return null;
  const now=performance.now(),track=portalItemTravel.get(d);
  if(now<(track?.cooldown??0))return null;
  const hit=portalDropMotion(portalIndex,from,to,[d.vx,d.vy,d.vz],r,(_gate,at)=>holdPortalItemArea(at[0],at[2],now+2800),hits);
  if(hit?.transferred)portalItemTravel.set(d,{until:now+2400,cooldown:now+140});
  return hit;
}
function usePortalFrame(hit){
  if(!localPortals()){showToast(portalThai()?'เปิดประตูมิติได้ในโหมดเล่นคนเดียว':'Portal travel is available in Singleplayer.');return;}
  const note=activatePortal({...hit,viewer:[player.x,player.z]},world.getMeshType,portalIndex,()=>{
    if(!saveWorld(false))return false;
    try{gameStorage.setItem(portalSlot(),JSON.stringify(portalIndex.rows()));return true;}catch{return false;}
  },portalThai());
  showToast(note);
}
function newPortalWarm(p,now,primary=true){
  const radius=Math.min(renderRadius(),primary?2:1);let state=portalNeighborhoods.get(p.id);
  if(!state){
    state={id:p.id,prime:createChunkPrime(true),vista:null,radius:-1,start:now,seen:now,next:now};
    portalNeighborhoods.set(p.id,state);
  }
  if(state.radius!==radius){state.radius=radius;state.tiles=portalWarmOrder(p,radius);state.keys=new Set(state.tiles.map(t=>t[2]));}
  state.seen=now;return state;
}
function retirePortalViews(now){
  portalStreamKeys.clear();
  const ranked=[...portalNeighborhoods.values()].sort((a,b)=>b.seen-a.seen);
  for(const [i,w] of ranked.entries()){
    if(i>=4||now-w.seen>(w.protected?3500:950)){
      w.prime.clear();w.vista?.dispose();portalNeighborhoods.delete(w.id);continue;
    }
    for(const key of w.keys)portalStreamKeys.add(key);
  }
}
const worldVistaRadius=(near,now=performance.now())=>vistaChunks(gameOptions.values.vistaDistance,near,Boolean(touch?.enabled))||(now<portalBridgeUntil?near:0);
function preparePortalWindow(p){
  for(const [cx,cz] of portalWarmOrder(p,1))world.ensure(cx,cz);
  const c=world.chunks.get(chunkCoord(p.cx)+','+chunkCoord(p.cz));
  if(c&&!c.meshReady)rebuildNearbyChunks(1,[c],2.2);
  return !!c?.meshReady;
}
function stepPortalCross(from,now){
  if(!localPortals()||!from||debugFlight||hatchClimb||mantle||isDead()||platformDemo?.pilot||
      pendingCoreWarp||personalWarpJob||platformDemo?.assembled&&rigOnDeck(platformDemo,player))return;
  const hit=portalTravel(portalIndex,from,player,PLAYER_RADIUS,
    player.sneaking||player.gliding?SNEAK_HEIGHT:PLAYER_HEIGHT,now,portalCooldown,preparePortalWindow,playerCollides);
  if(!hit)return;
  if(hit.pending){
    const p=hit.source,k=.022*hit.side-portalSide(p,player.x,player.z);
    player.x+=p.nx*k;player.z+=p.nz*k;return;
  }
  if(hit.blocked){
    const p=hit.source,k=.045*hit.side-portalSide(p,from[0],from[2]);
    player.x=from[0]+p.nx*k;player.y=from[1];player.z=from[2]+p.nz*k;
    const speed=player.velocityX*p.nx+player.velocityZ*p.nz,imp=(player.impulseX??0)*p.nx+(player.impulseZ??0)*p.nz;
    player.velocityX-=p.nx*speed;player.velocityZ-=p.nz*speed;
    player.impulseX=(player.impulseX??0)-p.nx*imp;player.impulseZ=(player.impulseZ??0)-p.nz*imp;
    if(now>portalBlockedHint){portalBlockedHint=now+1600;showToast(portalThai()?'ทางออกประตูมิติมีสิ่งกีดขวาง':'Portal exit blocked.');}
    return;
  }
  clearNpcGoAim();npcPortalFollow.record(playerNpcs.filter(m=>!m.goJob&&!m.colony?.respawn&&(!m.colony||m.colony.mode==='off'&&!m.colony.returning)),hit,worldTime);
  clearTraversal(traversal);
  const [x,y,z]=hit.exit,[vx,vy,vz]=hit.speed,[ix,iy,iz]=hit.impulse;
  if(Number.isFinite(player.jumpOrigin))player.jumpOrigin+=hit.destination.y-hit.source.y;
  Object.assign(player,{x,y,z,velocityX:vx,velocityY:vy,velocityZ:vz,impulseX:ix,impulseY:iy,impulseZ:iz,
    yaw:hit.turn(player.yaw),facingYaw:hit.turn(player.facingYaw)});
  playerStepRamp=null;riderLaunch=null;actionLock=null;roadCamera=null;
  portalCooldown=now;
  const arrival=portalNeighborhoods.get(hit.destination.id);
  portalWarm=newPortalWarm(hit.source,now);portalWarm.protected=true;
  if(arrival?.vista&&arrival.vistaCalls>0){
    portalWarm.vista?.dispose();portalWarm.vista=terrainVista;
    portalWarm.vistaCalls=(terrainVista?.stats().cachedTiles??0)+(terrainVista?.stats().coarseTiles??0);
    portalWarm.vista?.setCacheBudget(16*1024*1024,4*1024*1024);
    terrainVista=arrival.vista;terrainVista.setCacheBudget(48*1024*1024,12*1024*1024);
    arrival.vista=null;arrival.vistaCalls=0;portalBridgeUntil=now+2300;
  }
  retirePortalViews(now);
  // Use already-rendered destination meshes immediately, without an LOD fade.
  for(const [,,key] of arrival?.tiles??portalWarmOrder(hit.destination,1)){
    const c=world.chunks.get(key);if(c?.meshReady)c.lodAlpha=1;
  }
  portalHandoffUntil=now+32;
  vitals.resetFall();updateTarget();
  const key=worldKey();setTimeout(()=>{if(started&&worldKey()===key&&!worldLoad)savePosition();},180);
}
const timberAngles=new Map(),timberChanges=[],timberOwners=new Map(),timberGroups=new Map(),timberGroupCells=new Map(),timberCanopyChecks=new Set(),timberSeamChecks=new Set();
const timberChunks=new Map(),timberGroupRoots=new Map(),timberGroupEdges=new Map();
let timberRevision=0,timberGroupSeq=0;
const timberChunkKey=(x,z)=>Math.floor(x/16)+','+Math.floor(z/16);
function putTimberAngle(key,rotation){
  if(!timberAngles.has(key)){
    const [x,y,z]=key.split(',').map(Number),chunk=timberChunkKey(x,z);
    let rows=timberChunks.get(chunk);
    if(!rows)timberChunks.set(chunk,rows=new Map());
    rows.set(key,{x,y,z});timberRevision++;
  }
  timberAngles.set(key,rotation);
}
function deleteTimberAngle(key,x,z){
  if(!timberAngles.delete(key))return false;
  const chunk=timberChunkKey(x,z),rows=timberChunks.get(chunk);
  rows?.delete(key);if(!rows?.size)timberChunks.delete(chunk);
  timberRevision++;return true;
}
const newTimberGroup=()=>Date.now().toString(36)+'-'+(++timberGroupSeq).toString(36);
function setTimberGroup(key,group){
  const previous=timberGroups.get(key);
  if(previous===group)return;
  if(previous){const cells=timberGroupCells.get(previous);cells?.delete(key);if(!cells?.size)timberGroupCells.delete(previous);}
  if(!group){timberGroups.delete(key);return;}
  timberGroups.set(key,group);let cells=timberGroupCells.get(group);
  if(!cells)timberGroupCells.set(group,cells=new Set());cells.add(key);
}
function clearTimberGroups(){timberChunks.clear();timberGroupRoots.clear();timberGroupEdges.clear();timberRevision++;timberGroups.clear();timberGroupCells.clear();timberCanopyChecks.clear();timberSeamChecks.clear();}
let releasingTimber=false;
const portableTables=new Map();
const world = makeWorld(()=>mode,()=>profile,(x,y,z,id,old,renewed)=>{
  if(id!==old&&portableTables.size)portableTables.delete([x,y,z].join());
  if(id!==old&&timberAngles.size){
    const k=[x,y,z].join(),cutTimber=deleteTimberAngle(k,x,z);
    if(cutTimber)setTimberGroup(k,null);
    const job=timberOwners.get(k);
    if(job){job.rows.delete(k);timberOwners.delete(k);}
    if(!id&&old&&started&&!roomWorld&&!releasingTimber&&solidBlock({type:old})&&!saplingForLeaf(old))
      timberChanges.push({x,y,z,cutTimber});
  }
  if(id!==old)portalIndex.edited(x,y,z);
  if(vehicleCore(id)||vehicleCore(old))coreRevision++;
  if(started&&id!==old){snowCover?.invalidate(x,z);terrainVista?.invalidateBuild(x,z);for(const w of portalNeighborhoods.values())w.vista?.invalidateBuild(x,z);}
  if(started&&id!==old&&([id,old].some(t=>/(?:_log|_leaves|mushroom_(?:stem|cap))$/.test(t??''))||
    id===null&&old==null||profile?.skyRuins?.column(x,z)?.some(([lo,hi])=>y>=lo&&y<=hi))){terrainVista?.invalidateAt(x,z);for(const w of portalNeighborhoods.values())w.vista?.invalidateAt(x,z);}
  if(started){observeDoorSwing(x,y,z,id,old);if(id!==old)prioritizeMeshEdit(x,z);}
  if(id!==old&&(actorSkyOpaque(id)!==actorSkyOpaque(old)||foliageKind(id)!==foliageKind(old)||isLightEmitter(id)||isLightEmitter(old)))actorLightRegions.clear();
  if(renewed&&!inRoomSave())queueSave();
  forestry?.onEdit(x,y,z,old,id);
  if(started&&mode==='survival'&&!roomWorld&&id!==old)grassGrowth.note(x,z);
  worldMap?.edit(x,y,z,id);waypointRoute.edit(x,y,z);
  if(roomWorld?.isHost){if(roomRigEdits)roomRigEdits.push([x,y,z,id]);else{roomEditKeys.add([x,y,z].join(','));roomWorld.publish([[x,y,z,id]]);}}
});
const blocksGrassSky=id=>Boolean(id&&!BLOCK_BY_ID.get(id)?.plant);
const grassWorld={chunks:world.chunks,loaded:world.loaded,type:(x,y,z)=>world.getBlock(x,y,z)?.type,
  top:(x,z)=>world.getTop(x,z,blocksGrassSky),write:world.edit};
const textureTiles = new Map(), staticItemIcons=new Map();
let staticIconRaster=null;
let selectedSlot = 0;
const terrainFilter=gl&&gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)>8&&!!shadowShaderPrefix(gl);
let atlasTexture = null,pilotGlowAtlas=null,terrainMips=null;
let voxelLocations = null;
let sunShadow=null, contactShadows, meshRevision=0;
const shadowNearReuse=glParams.get('shadowNearReuse')==='1';
const shadowChunkIds=new WeakMap();
let nextShadowChunkId=1;
let lightingEnabled=true;
try{lightingEnabled=localStorage.getItem('minecraft-web-lighting')!=='off';}catch{}
function toggleLighting(){if(!sunShadow)return;gameOptions.set('lighting',!lightingEnabled);showToast(lightingEnabled?'Real-time shadows on':'Real-time shadows off');}
let blobShadows,voxelProgram = null, terrainDepthProgram=null,terrainDepthLocations=null,terrainDepthMaxAttribs=0;
let lineProgram = null,buildingPreviewProgram=null,deathLootBeam=null,signRenderer=null;
let outlineBuffer = null,lineGuideBuffer=null,oreSenseBuffer=null,oreSenseDrawKey='',routeBuffer=null,routeDrawKey="",routeDrawCount=0;
let currentDrop=null,pendingDropClick=null,dropClickUsesCursor=false,dropScreenCamera=null;
let currentTarget = null,voidSwimmer=null,drawVoidSwimmer=null,drawSkyWhale=null,drawFarHull=null;
let pointerLocked = false;
let mouseDragging = false;
let miningHeld=false,pendingMobClick=null,lastMiningContact=-Infinity,heardMiningSwing=-Infinity;
const digProgress=createMiningProgress(),digCracks=new Map(),digMeter=document.querySelector('#dig-meter');
function clearMiningAim(){digProgress.clear();digCracks.clear();digMeter.hidden=true;}
function stopMining(){clearMiningAim();miningHeld=false;pendingMobClick=null;pendingDropClick=null;dropClickUsesCursor=false;digMeter.hidden=true;}
function startMining(deferMob=false){
  if(rigPick){rigPickAction('a');return;}
  if(!playing||debugFlight)return;updateTarget();
  if(currentDrop){const item=currentDrop.item;stopMining();if(deferMob)pendingDropClick=item;else drops.collectAt(item,player);return;}
  swingMain();
  if(currentWild){stopMining();reactWild(currentWild.mob,"startle");return;}
  if(currentMob){
    const m=currentMob.mob;stopMining();
    if(deferMob)pendingMobClick=m;else strikeMob(m);
    updateTarget();return;
  }
  if(carriesWeapon()){stopMining();return;}
  clearMiningAim();miningHeld=true;
}
function stepMining(dt){
  if(miningHeld&&carriesWeapon()){stopMining();return;}
  if(!miningHeld||mode!=='survival'||!playing||!currentTarget||currentMob||currentWild||currentDrop){clearMiningAim();return;}
  const movingCell=currentTarget.cell, {x,y,z}=movingCell??currentTarget,
    block=movingCell?{type:movingCell.id}:getBlock(x,y,z);
  if(movingCell?.locked){
    stopMining();showToast('Dock before changing the frame or machinery');return;
  }
  if(!block){clearMiningAim();return;}
  if(isPuzzleBlock(block.type)){stopMining();showToast('The stone does not yield to tools');return;}
  const tool=workingItem()??'',rule=miningRule(inventoryBlock(block.type),tool);
  if(rule.blocked){stopMining();showToast(rule.reason);return;}
  const key=[movingCell?'vehicle':'world',x,y,z,block.type,tool,selectedSlot].join('/'),now=performance.now();
  if(digCracks.size&&!digCracks.has(key))digCracks.clear();
  const ratio=digProgress.step(key,dt,rule.seconds*(player.grounded?1:1.7)/miningRate(rule.wrongTool?null:tool,block.type),now);
  if(hasMiningCrackOverlay(currentTarget,block.type)){
    if(!digCracks.has(key)&&digCracks.size>=24)digCracks.delete(digCracks.keys().next().value);
    digCracks.set(key,{target:{...currentTarget},block:block.type,ratio,until:now+2000});
  }
  if(worldTime-handSwingStart>handDuration()+.01)swingMain();
  // One soft contact per visible mining swing. Fast breaks keep just their existing break cue.
  if(ratio<1&&handAction==='break'&&handSwingStart!==heardMiningSwing){
    heardMiningSwing=handSwingStart;
    if(now-lastMiningContact>=135){
      lastMiningContact=now;
      foley.play('mine',block.type,tool?.endsWith('_pickaxe')?.84:tool?.endsWith('_axe')?.76:.68);
      blockChip(currentTarget,block.type);
    }
  }
  digMeter.hidden=false;digMeter.style.setProperty('--dig',Math.round(ratio*100)+'%');
  if(ratio>=1){
    digProgress.clear(key);digCracks.delete(key);
    if(!breakTarget())stopMining();else{digMeter.hidden=true;updateTarget();}
  }
}
let dragMoved = false;
let started = false;
let cardPlaySeconds=0;
let playing = false;
let debugVisible = false;
let hudVisible = true;
const paperDollVisibility=createPaperDollVisibility();
let lastFrame = 0;
let lastHudUpdate = 0;
const frameGraph=makeFrameGraph(document.querySelector('#frame-graph')),framePacer=makeFramePacer(),gpuTimer=makeGpuTimer(gl);
const dynamicResolution=makeDynamicResolution({effects:true});
let renderStats={scale:100,terrain:0,skipped:0,mobs:0};
document.addEventListener('visibilitychange',()=>{framePacer.reset();dynamicResolution.suspend();});
let measureFrame=false,debrisMs=0,meshMs=0,editMs=0,cpmMs=0;
const frameCosts={main:0,stream:0,lod:0,upload:0,shadow:0,mirror:0,mobs:0};
function uploadChunkData(data){
  const start=measureFrame?performance.now():0;
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  if(measureFrame)frameCosts.upload+=performance.now()-start;
}
let toastTimer = 0;
let saveTimer = 0;
let worldTime = 0, lastSplashTime=-Infinity;
let previewClock = 0, sprintToggled=false;
const traversal=makeTraversal();
const actionDodge=createDodge(),actionOrbitFacing=createActionOrbitFacing(),actionReticle=document.querySelector('#action-reticle');
let actionLock=null,actionLostSight=0,actionOrbitBefore=false;
let orbitDistance = 4.2, orbitClose=false,roadCamera=null,rigOrbitClose=false,helmCamera=null;
const helmTerrainBounds=(x,y,z)=>cameraBoundsAt(x,y,z,true);
const orbitZoomButton=document.querySelector('#orbit-zoom');
const orbitFacingButton=document.querySelector('#orbit-facing');
const ORBIT_FACING_KEY='minecraft-web-orbit-forward-turn',ORBIT_ZOOM_KEY='minecraft-web-orbit-zoom';
let orbitForwardOnly=false;
try{orbitForwardOnly=localStorage.getItem(ORBIT_FACING_KEY)==='on';orbitClose=localStorage.getItem(ORBIT_ZOOM_KEY)==='close';}catch{}
function paintOrbitFacing(){
  orbitFacingButton.textContent='Orbit facing: '+(orbitForwardOnly?'Forward only':'Follow until idle')+' (O)';
  orbitFacingButton.setAttribute('aria-pressed',String(orbitForwardOnly));
}
function toggleOrbitFacing(){
  orbitForwardOnly=!orbitForwardOnly;
  actionOrbitFacing.reset();
  try{localStorage.setItem(ORBIT_FACING_KEY,orbitForwardOnly?'on':'off');}catch{}
  paintOrbitFacing();
  showToast(orbitForwardOnly?'Orbit: head follows camera only while moving forward':'Orbit: follow while moving, free look after 1.5 s idle');
}
function paintOrbitZoom(){orbitZoomButton.textContent='Orbit zoom: '+(orbitClose?'Close-up':'Normal');}
function toggleOrbitZoom(){
  orbitClose=!orbitClose;
  try{localStorage.setItem(ORBIT_ZOOM_KEY,orbitClose?'close':'normal');}catch{}
  paintOrbitZoom();
  if(!viewMode)cycleView();
  showToast(orbitClose?'Orbit close-up':'Orbit normal');
}
const movementPose=createMovementPose(),cpmLocomotion=createCpmLocomotion();
let gaitWeight = 0, gaitFrom = 0, gaitTarget = 0, gaitStart = 0;
let viewMode = 0;
let playerModel = null;
let vanillaHand = null;
const VANILLA_STRIKE_SECONDS=.30, SWORD_SWEEP_SECONDS=.38;
const handDuration=()=>handAction==='throw'?.40:handAction==='place'?.27:handAction==='eat'?EAT_DURATION:comboSword?SWORD_SWEEP_SECONDS:VANILLA_STRIKE_SECONDS;
let handSwingStart=-Infinity, throwPower=0, handAction='break', offhandSwing=false, swordCombo=0, comboSword=null, queuedSword=null;
let emptyHand=false, heldRenderer=null;
let rigPick=null,rigPickGuide=null,rigPickHover=null,rigSelections=new Map();
let platformDemo=null,platformStation=null,rigGuide=null,rigSelectionHighlight=null,rigIssue=null,rigIssueBuffer=null,rigIssueDrawKey="";
const equip=makeEquip(),offEquip=makeEquip();
const handButton=document.querySelector('#hand-button');
const soundButton=document.querySelector('#sound-button');
const footstepSlider=document.querySelector('#footstep-volume');
const footstepLabel=document.querySelector('#footstep-volume-value');
let footstepVolume=0;
try{
  footstepVolume=Math.max(0,Math.min(100,Number(localStorage.getItem('wildgrid-footstep-volume'))||0));
}catch{}
const foley=makeFoley(),fragments=makeFragments(Math.random,floatingWaterline);
let swimSoundDistance=0,swimWakeDistance=0;
let drawFragments=null,drawSwimMotes=null,drawWaterDistortion=null;
const worldFlames=makePixelFlames(),viewFlames=makePixelFlames();
let flameCache={key:'',until:0,rows:[]};
function lowEffects(){const q=gameOptions.values.debrisQuality;return q==='low'||q==='auto'&&touch?.enabled;}
function nearbyFlames(eye){
  if(!started||debugFlight||gameOptions.values.debrisQuality==='off')return [];
  const cx=chunkCoord(eye[0]),cz=chunkCoord(eye[2]),key=cx+':'+cz,now=performance.now();
  if(key!==flameCache.key||now>=flameCache.until){
    const low=lowEffects(),near=[];
    for(const t of world.lightsNear(cx,cz)){
      const a=placedFlameAnchor(t);if(!a)continue;
      const d=(a.x-eye[0])**2+(a.y-eye[1])**2+(a.z-eye[2])**2;
      if(d>(low?14:23)**2||ambientWaterAt(a.x,a.y,a.z))continue;
      near.push({a,d});
    }
    near.sort((a,b)=>a.d-b.d);
    flameCache={key,until:now+180,rows:near.slice(0,low?5:10).map(r=>r.a)};
  }
  return flameCache.rows;
}
function blockChip(target,type){
  if(!target||target.platform||target.portal||gameOptions.values.debrisQuality==='off')return;
  const normal=target.normal??(target.previous?[target.previous.x-target.x,target.previous.y-target.y,target.previous.z-target.z]:null);
  if(!normal||normal.reduce((n,v)=>n+Math.abs(v),0)!==1)return;
  const face=FACE_LIST.find(f=>f.delta.every((v,i)=>v===normal[i]))?.name??'top';
  const uv=tileCoordinates(BLOCK_BY_ID.get(type)?.rock??textureForFace(type,face));
  const low=lowEffects();
  fragments.chip(target,uv,tintFor(type),normal,low?2:4,low?80:180);
}
function pixelSpark(point,strength,kind){
  if(!started||debugFlight||gameOptions.values.debrisQuality==='off'||!point||Math.hypot(point.x-player.x,point.y-player.y,point.z-player.z)>18)return;
  fragments.sparks(point,strength,kind,lowEffects());
}
function guardSpark(){
  const [dx,dy,dz]=cameraDirection();
  pixelSpark({x:player.x+dx*.82,y:player.y+player.eyeHeight+dy*.82-.24,z:player.z+dz*.82},1.45,'guard');
}
function surfaceDust(type,strength){
  if(!type||gameOptions.values.debrisQuality==='off'||!BLOCK_BY_ID.has(type))return;
  const low=lowEffects(),uv=tileCoordinates(BLOCK_BY_ID.get(type)?.rock??textureForFace(type,'top'));
  fragments.dust({x:player.x,y:player.y,z:player.z},uv,tintFor(type),strength,low);
}

const swimMotes=makeSwimMotes();
try{foley.setMuted(localStorage.getItem('minecraft-web-sound')==='off');}catch{}
function refreshSound(){soundButton.disabled=!foley.available;soundButton.textContent='Sound: '+(!foley.available?'Unavailable':foley.muted?'Off':'On');}
function toggleSound(){if(!foley.available)return;foley.setMuted(!foley.muted);if(!foley.muted)foley.unlock();refreshSound();try{localStorage.setItem('minecraft-web-sound',foley.muted?'off':'on');}catch{}}
function toggleEmptyHand(){cancelThrow();emptyHand=!emptyHand;handButton.textContent=emptyHand?'Hand: Empty':'Hand: Hotbar';updateSelectedName();showToast(emptyHand?'Empty hand':'Holding the selected block');}
let playerModelError = 'Choose a CPM model first';
let modelAnimation = -1, modelPose=-1;
let cpmLandingUntil=-Infinity,cpmLandingSpeed=0;
const posePicker = document.querySelector('#cpm-pose');
function paintBindLabels(){
  document.querySelector('#world-topbar')?.refreshBindings?.();
  const launch=document.querySelector('#quick-menu-launch');
  launch.querySelector('kbd').textContent=gameOptions.keyName('quickMenu');
  launch.title='Open Quick Menu ('+gameOptions.keyName('quickMenu')+')';
  posePicker.textContent='CPM animations ('+gameOptions.keyName('animationMenu')+')';}

const animationMenu=document.querySelector('#cpm-animation-menu'),
  animationSearch=document.querySelector('#cpm-menu-search'), animationList=document.querySelector('#cpm-menu-list');
let resumeAfterAnimation=false,relockAfterAnimation=false,animationPreviousView=null,animationFromPause=false;
const cpmMenuWidth=document.querySelector('#cpm-menu-width'),cpmMenuMinimize=document.querySelector('#cpm-menu-minimize');
try{animationMenu.toggleAttribute('data-wide',localStorage.getItem('wildgrid-cpm-menu-width')==='wide');}catch{}
function sizeAnimationMenu(which){
  if(which==='minimize'){
    const mini=animationMenu.toggleAttribute('data-minimized');
    cpmMenuMinimize.textContent=mini?'+':'−';cpmMenuMinimize.ariaLabel=mini?'Restore menu':'Minimize menu';
  }else{
    const wide=animationMenu.toggleAttribute('data-wide');
    cpmMenuWidth.textContent=wide?'Compact':'Wide';
    try{localStorage.setItem('wildgrid-cpm-menu-width',wide?'wide':'compact');}catch{}
  }
  if(animationPosition)placeAnimationMenu(animationPosition.left,animationPosition.top);
}
cpmMenuWidth.textContent=animationMenu.hasAttribute('data-wide')?'Compact':'Wide';
const animationHandle=document.querySelector('#cpm-menu-handle');
const animationReset=document.querySelector('#cpm-menu-reset');
let animationPosition=null,animationDrag=null;
function placeAnimationMenu(x,y){
  const rect=animationMenu.getBoundingClientRect(), pad=6;
  const bound=(value,limit)=>Math.min(Math.max(pad,limit-pad),Math.max(pad,value));
  const left=bound(x,document.documentElement.clientWidth-rect.width);
  const top=bound(y,document.documentElement.clientHeight-rect.height);
  animationPosition={left,top};
  animationMenu.dataset.positioned='';
  animationMenu.style.left=left+'px';animationMenu.style.top=top+'px';
}
function resetAllAnimations(){
  modelAnimation=-1;modelPose=-1;playerModel?.resetLayers?.();posePicker.value='-1';posePicker.textContent='CPM animations (Alt+G)';
  cpmElytra.checked=cpmArmor.checked=cpmEyeGlow.checked=false;paintGlideTest();
  playerModel?.resetPlayback?.();syncRoomAppearance();
  animationSearch.value='';paintAnimationMenu();
  showToast('CPM: reset to automatic movement');
}
function installAnimationDrag(){
  animationHandle.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||event.target.closest('button'))return;
    const {left,top}=animationMenu.getBoundingClientRect();
    animationDrag={id:event.pointerId,dx:event.clientX-left,dy:event.clientY-top};
    animationHandle.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  animationHandle.addEventListener('pointermove',event=>{
    if(animationDrag?.id===event.pointerId)placeAnimationMenu(event.clientX-animationDrag.dx,event.clientY-animationDrag.dy);
  });
  animationHandle.addEventListener('lostpointercapture',()=>{animationDrag=null;});
  window.addEventListener('resize',()=>{
    if(animationMenu.open&&animationPosition)placeAnimationMenu(animationPosition.left,animationPosition.top);
  });
}
const titleCase=x=>x.toLowerCase().replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
const automaticAnimation={index:-1,label:'Automatic movement pose',kind:'POSE',category:'Movement'};
const cpmUi={};
for(const k of ['menu-sort','menu-folders','menu-properties','properties','property-list','profile','profile-name','condition-status','menu-tuning','tuning','tune-rule','tune-fields','tune-reset'])
  cpmUi[k]=document.getElementById('cpm-'+k);
const cpmIsLayer=r=>['LAYER','VALUE_LAYER'].includes(r.kind)&&!!r.key&&!!playerModel?.setLayer;
const cpmIsPose=r=>r?.kind==='POSE'||r?.kind==='CUSTOM_POSE';
const cpmValue=r=>playerModel.layerValue?.(r.key)??r.defaultValue??0;
function animationChoices(){
  return [automaticAnimation,...(playerModel?.animations||[]).flatMap((name,index)=>{
    const g=playerModel.animationGroups?.[index];
    const pose=g?.pose?.toUpperCase(),kind=g?.kind?.toUpperCase()||'';
    const label=pose?titleCase(pose):(g?.name||g?.label||name).replace(/^(?:Pose|Gesture|(?:Value )?Layer):\s*/i,'');
    if(!label||g?.hidden||/^(?:osc:|\/?(?:vmc|mc\/ext)\/)/i.test(label))return [];
    return [{...g,index,label,kind,category:pose?'Movement':kind||'Gesture',count:g?.count||1,original:name}];
  })];
}
function cpmButton(text){
  const b=document.createElement('button');b.type='button';
  const t=document.createElement('span');t.textContent=text;b.append(t);return b;
}
function cpmLayer(r,text){
  if(r.kind==='LAYER'){
    const b=cpmButton(text);b.className='cpm-layer-toggle';b.dataset.cpmToggle=r.key;
    const paint=()=>b.setAttribute('aria-pressed',String(cpmValue(r)>0));paint();
    b.onclick=()=>{playerModel.setLayer(r.key,Number(cpmValue(r)<=0));paint();};return b;
  }
  const box=document.createElement('label'),line=document.createElement('span'),label=document.createElement('b'),
    out=document.createElement('output'), slider=document.createElement('input');
  box.className='cpm-layer-range';label.textContent=text;line.append(label,out);
  const max=Math.max(1,Math.min(1000,Number(r.maxValue)||100));
  slider.type='range';slider.min='0';slider.max=String(max);slider.value=String(Math.round(cpmValue(r)*max));
  slider.dataset.cpmValue=r.key;slider.setAttribute('aria-label',r.label);out.value=slider.value;
  slider.oninput=()=>{out.value=slider.value;playerModel.setLayer(r.key,Number(slider.value)/max);};
  box.append(line,slider);return box;
}
function cpmLayerChoice(rows,text){
  const box=document.createElement('label'),label=document.createElement('span'),select=document.createElement('select');
  box.className='cpm-choice';label.textContent=text;select.add(new Option('None',''));
  rows.forEach(r=>select.add(new Option(r.label.replace(/^\d+:\s*/,''),r.key)));
  select.value=rows.find(r=>cpmValue(r)>0)?.key??'';
  select.onchange=()=>rows.forEach(r=>playerModel.setLayer(r.key,Number(r.key===select.value)));
  box.append(label,select);return box;
}
const cpmProfileKey=()=> 'wildgrid.cpm.profiles.v1:'+(playerModel?.fileName??'').slice(0,250);
function cpmProfiles(){
  try{const a=JSON.parse(localStorage.getItem(cpmProfileKey()));return Array.isArray(a)?a.filter(r=>typeof r?.name==='string'&&Array.isArray(r.values)).slice(0,24):[];}catch{return [];}
}
const cpmPropertyRows=()=>animationChoices().filter(r=>r.property&&cpmIsLayer(r));
function paintCpmProperties(){
  const rows=cpmPropertyRows(),p=cpmUi.profile,selected=p.value;
  cpmUi['property-list'].replaceChildren(...rows.map(r=>cpmLayer(r,r.label)));
  cpmUi['menu-properties'].disabled=!rows.length;
  if(!rows.length){cpmUi.properties.hidden=true;cpmUi['menu-properties'].setAttribute('aria-expanded','false');}
  p.replaceChildren(new Option('[Create Profile]',''),...cpmProfiles().map(r=>new Option(r.name,r.name)));
  p.value=[...p.options].some(o=>o.value===selected)?selected:'';
}
function setCpmProfile(action){
  const rows=cpmPropertyRows();if(!rows.length)return;
  const items=cpmProfiles(),p=cpmUi.profile,selected=p.value,entry=items.find(x=>x.name===selected),input=cpmUi['profile-name'];
  if(action==='load'||action==='defaults'){
    if(action==='load'&&!entry)return;
    const values=new Map(action==='load'?entry.values.filter(x=>Array.isArray(x)&&x.length===2&&Number.isFinite(x[1])):[]);
    rows.forEach(r=>playerModel.setLayer(r.key,values.get(r.key)??r.defaultValue??0));
    paintCpmProperties();return;
  }
  const name=selected||(action==='save'?input.value.trim():'');
  if(!name){if(action==='save'){input.focus();showToast('Name the new profile first');}return;}
  const next=items.filter(x=>x.name!==name);
  if(action==='save'){
    if(next.length>=24){showToast('This model already has 24 profiles');return;}
    next.push({name,values:rows.map(r=>[r.key,cpmValue(r)])});
  }
  try{localStorage.setItem(cpmProfileKey(),JSON.stringify(next));}catch{showToast('Could not save local model profiles');return;}
  input.value='';paintCpmProperties();if(action==='save')p.value=name;
}
function paintCpmTuning(rebuild=true){
  const entries=playerModel?.conditionTuning??[],pane=cpmUi.tuning,select=cpmUi['tune-rule'],button=cpmUi['menu-tuning'];
  button.disabled=!entries.length;
  if(!entries.length){pane.hidden=true;button.setAttribute('aria-expanded','false');}
  if(rebuild){
    const selected=select.value;
    const groups=playerModel?.animationGroups??[];
    select.replaceChildren(...entries.map((r,i)=>{
      const g=groups.find(g=>g.files?.includes(r.main));
      return new Option(g?.name??r.main,String(i));
    }));
    if([...select.options].some(o=>o.value===selected))select.value=selected;
  }
  const rule=entries[Number(select.value)];
  const fields=cpmUi['tune-fields'];fields.replaceChildren();
  cpmUi['tune-reset'].disabled=!rule;
  if(!rule)return;
  for(const c of rule.thresholds){
    const label=document.createElement('label'),title=document.createElement('span'),input=document.createElement('input'),note=document.createElement('small');
    const unit=/^movement\..*speed$/.test(c.field)?' blocks/s':'';
    label.className='cpm-threshold';title.textContent=c.field+' '+c.op;
    note.textContent='Model default: '+c.original+unit;
    input.type='number';input.step='any';input.min='-10000000';input.max='10000000';
    input.value=String(playerModel.tunedCondition(rule.identity,c.slot)??c.original);
    input.setAttribute('aria-label',c.field+' '+c.op);input.dataset.conditionField=c.field;
    const model=playerModel;
    input.onchange=()=>{
      if(model!==playerModel)return;
      if(!input.validity.valid||!Number.isFinite(input.valueAsNumber)){
        input.value=String(model.tunedCondition(rule.identity,c.slot)??c.original);return;
      }
      if(!model.tuneCondition(rule.identity,c.slot,input.valueAsNumber))showToast('Condition changed for now; browser could not save it');
    };
    label.append(title,input,note);fields.append(label);
  }
}
function showCpmPane(name){
  for(const other of ['properties','tuning']){
    const hidden=other!==name;
    cpmUi[other].hidden=hidden;cpmUi['menu-'+other].setAttribute('aria-expanded',String(!hidden));
  }
}
function paintAnimationMenu(){
  animationList.replaceChildren();paintCpmProperties();paintCpmTuning();
  const query=animationSearch.value.trim().toLowerCase(),groups=new Map(),choices=new Map();
  const match=r=>!query||[r.label,r.category,r.original,r.menuGroup].some(s=>s?.toLowerCase().includes(query));
  function add(name,entry){
    const parts=name.split(/[\\/]/).map(x=>x.trim()).filter(Boolean);
    const path=cpmUi['menu-folders'].checked&&parts.length>1?parts.slice(0,-1).join(' / '):'All';
    const group=entry.r?.pose?'Vanilla poses':path;
    if(!groups.has(group))groups.set(group,[]);groups.get(group).push({...entry,text:path==='All'?name:parts.at(-1)});
  }
  for(const r of animationChoices()){
    if(r.property)continue;
    if(r.menuGroup&&r.kind==='LAYER'&&cpmIsLayer(r)){
      if(!choices.has(r.menuGroup))choices.set(r.menuGroup,[]);choices.get(r.menuGroup).push(r);
    }else if(match(r))add(r.label,{r});
  }
  for(const [name,rows] of choices)if(rows.some(match))add(name,{rows});
  const sort=cpmUi['menu-sort'].checked;
  const paths=[...groups.keys()].sort((a,b)=>a==='All'?-1:b==='All'?1:a==='Vanilla poses'?1:b==='Vanilla poses'?-1:sort?a.localeCompare(b):0);
  for(const path of paths){
    const vanilla=path==='Vanilla poses';
    const section=document.createElement(vanilla?'details':'section'),title=document.createElement(vanilla?'summary':'h3'),grid=document.createElement('div');
    if(vanilla)section.open=!!query;
    title.textContent='— '+path+' —';grid.className='cpm-menu-grid';section.append(title,grid);
    const rows=groups.get(path);if(sort)rows.sort((a,b)=>a.text.localeCompare(b.text));
    for(const {r,rows:alternatives,text} of rows){
      if(alternatives){grid.append(cpmLayerChoice(alternatives,text));continue;}
      if(cpmIsLayer(r)){grid.append(cpmLayer(r,text));continue;}
      const b=cpmButton(text);b.dataset.animationIndex=String(r.index);
      b.setAttribute('aria-pressed',String(r.index===-1?modelPose<0:modelPose===r.index||modelAnimation===r.index));
      const note=r.files?.some(f=>playerModel.conditions?.includes(f))?'Auto':r.count>1?r.count+' tracks':r.index>=0&&cpmIsPose(r)?'Pose':'';
      if(note){const small=document.createElement('small');small.textContent=note;b.append(small);}
      b.onclick=()=>{changeModelAnimation(r.index);paintAnimationMenu();};grid.append(b);
    }
    animationList.append(section);
  }
  if(!groups.size)animationList.textContent='No animations match your search.';
  const n=playerModel?.conditions?.length??0,off=playerModel?.unsupportedConditions??0;
  cpmUi['condition-status'].textContent=n||off?n+' condition rules'+(off?' · '+off+' unsupported':'')+' · local playback':'Alt+G · Esc';
  if(animationMenu.open&&animationPosition)placeAnimationMenu(animationPosition.left,animationPosition.top);
}
function openAnimationMenu(){
  if(animationMenu.open||!ui.inventory.hidden)return;
  animationPreviousView=viewMode;
  animationFromPause=started&&!ui.pause.hidden;
  if(started){viewMode=1;if(animationFromPause)ui.pause.hidden=true;}
  resumeAfterAnimation=started&&playing;
  relockAfterAnimation=pointerLocked;
  pressed.clear();mouseDragging=false;playing=false;
  animationSearch.value='';paintAnimationMenu();animationMenu.showModal();if(animationPosition)placeAnimationMenu(animationPosition.left,animationPosition.top);(animationMenu.hasAttribute('data-minimized')?cpmMenuMinimize:animationSearch).focus();
  if(pointerLocked)document.exitPointerLock();
  touch?.sync();
}
function closeAnimationMenu(){
  if(!animationMenu.open)return;
  animationMenu.close();
  if(animationPreviousView!==null)viewMode=animationPreviousView;
  if(animationFromPause)ui.pause.hidden=false;
  animationPreviousView=null;animationFromPause=false;
  if(resumeAfterAnimation){ui.pause.hidden=true;playing=true;if(relockAfterAnimation)requestPointer();}
  resumeAfterAnimation=false;relockAfterAnimation=false;touch?.sync();
}

const cpmLook=document.querySelector('#cpm-look'), cpmElytra=document.querySelector('#cpm-elytra'),
  glideTestButton=document.querySelector('#glide-test'),
  cpmArmor=document.querySelector('#cpm-armor'), cpmGear=document.querySelector('#cpm-gear'),
  cpmEyeGlow=document.querySelector('#cpm-eye-glow'), cpmLightOutput=document.querySelector('#cpm-light-output'),
  cpmLightChannelsOutput=document.querySelector('#cpm-light-channels');
let cpmWorldLight=false;
try{cpmWorldLight=localStorage.getItem('minecraft-web-cpm-world-light')==='on';}catch{}
function paintCpmLook(){cpmLook.textContent='CPM shading: '+(cpmWorldLight?'World':'Editor');}
function changeModelAnimation(index) {
  const row=animationChoices().find(row=>row.index===index);
  if(index===-1||cpmIsPose(row)&&playerModel?.setLayer)modelPose=index;
  else {if(modelAnimation===index&&index>=0)playerModel?.resetPlayback?.();modelAnimation=index;}
  if(index===-1)modelAnimation=-1;
  syncRoomAppearance();
  posePicker.value = String(index);
  const label=animationChoices().find(row=>row.index===index)?.label||automaticAnimation.label;
  posePicker.textContent='CPM animations (Alt+G): '+label;
  showToast('CPM: '+label);
}
function cpmConditionInputs(actor,main,off){
  const contact=waterContact(player,waterAt);
  const vx=actor.cpmTravelX??0,vz=actor.cpmTravelZ??0,vy=player.velocityY??0;
  const motion=cpmTravelDirection(vx,vz,actor.facingYaw??actor.yaw??0);
  const landed=player.grounded&&previewClock<cpmLandingUntil;
  const heldItem=item=>{const type=item?.type;return type?(BLOCK_BY_ID.get(type)?.key??String(type)):'air';};
  return {
    'movement.moving_forward':motion.forwardMove,'movement.moving_backward':motion.backwardMove,
    'movement.strafing_left':motion.strafeLeft,'movement.strafing_right':motion.strafeRight,
    'movement.forward_speed':motion.forward,'movement.sideways_speed':motion.side,
    'movement.moving':motion.moving,'movement.on_ground':player.grounded,
    'movement.sprinting':player.sprinting,'movement.sneaking':player.sneaking,
    'movement.swimming':player.airPose==='swim','movement.in_water':contact.wet,
    'movement.underwater':contact.headUnder,'movement.gliding':player.gliding,
    'movement.flying':creativeFlying,'movement.climbing':!!(mantle||traversal.wall),'movement.jump_pressed':pressed.has('Space')||!!touch?.jumpHeld,
    'player.jumping':!player.grounded&&vy>.05,'player.underwater':contact.headUnder,
    'movement.falling':!player.grounded&&vy<-.05,
    'movement.horizontal_speed':motion.speed,'movement.vertical_speed':vy,
    'movement.speed':Math.hypot(vx,vy,vz),'movement.just_landed':landed,
    'movement.landing_vertical_speed':landed?cpmLandingSpeed:0,
    'player.alive':!isDead(),'player.creative':mode!=='survival','player.gamemode':mode==='survival'?'survival':'creative','player.health':mode==='survival'?vitals.health:undefined,'player.food':mode==='survival'?vitals.food:undefined,'vehicle.present':false,
    'position.x':player.x,'position.y':player.y,'position.z':player.z,
    'item:mainhand:name':heldItem(main),'item:offhand:name':heldItem(off)
  };
}
const avatarDialog=document.querySelector('#avatar-dialog'),avatarDone=document.querySelector('#avatar-done');
const avatarDefault=document.querySelector('#avatar-default');
let avatarReturnFocus=null,avatarResume=false;
let modelLoading = false;
let modelLoadGeneration = 0;

let riderMotion=null,riderLaunch=null;
function inheritRiderMotion(v){
  if(!v||riderMotion?.rig!==v)return;
  applyPlayerImpulse(player,...supportPointVelocity(riderMotion.before,v,player,riderMotion.dt));
}

// World coordinates stay on the CPU; only nearby relative positions reach WebGL.
const player = {
  x: 7.5,
  y: 8,
  z: 0.5,
  velocityX: 0,
  velocityY: 0,
  velocityZ: 0,
  travel: 0, gaitPhase: 0,
  sprinting: false,
  sneaking:false,eyeHeight:EYE_HEIGHT,gliding:false,glideTilt:0,glideTick:0,jumpOrigin:null,airPose:'idle',
  yaw: 0,
  facingYaw: 0,
  headYaw: 0, headPitch: -.05,
  verticalTick: .05,
  pitch: -0.05,
  grounded: false,
};

const getBlock=world.getBlock;
const forestrySaveKey=()=>worldSlotKey(mode==='survival'?FORESTRY_KEY:'wildgrid-creative-forestry-v1');
const forestry=createForestry({read:(x,y,z)=>getBlock(x,y,z)?.type,loaded:world.loaded,edited:(x,y,z)=>!!world.getEdit(x,y,z),profile:()=>profile,skill,
  obstructed:(x,y,z)=>started&&blockIntersectsPlayer(x,y,z),write:setEditedBlock,
  drop:(x,y,z,item)=>{if(mode==='survival'&&!roomWorld&&drops.normalCount()<MAX_WORLD_DROPS)drops.spawn(item,{x:x+.5,y:y+.45,z:z+.5,vy:.36,delay:.25});},
});
const fallingTrees=[],landedWood=[];
function treeChunk(x,z){return world.chunks.get(chunkCoord(x)+','+chunkCoord(z));}
function treeObstacle(x,y,z){
  const id=world.getMeshType(x,y,z);
  // Flatten natural ground cover, but leave crops, saplings and placed decor intact.
  const cover=id&&Object.hasOwn(BIOME_DECOR,id)&&!world.getEdit(x,y,z)&&!BLOCK_BY_ID.get(id)?.rock;
  // A moving actor may delay placement but must never act as a floor.
  return !!id&&!cover;
}
function startTreeFall(plan,cut,id){
  const f=makeFall(plan,cut,id,player);
  if(!f||!landing(f,treeObstacle))return;
  launchFall(f);
}
function launchFall(f){
  f.group??=newTimberGroup();timberGroupRoots.set(f.group,{x:f.x,y:f.y,z:f.z});if(f.job)f.job.id=f.group;
  // Recheck after removing the trunk so a former branch cannot support itself.
  for(const p of f.logs)world.edit(...p,null);
  for(const leaf of f.leaves){
    leaf.id=world.getMeshType(...leaf.pos);
    world.edit(...leaf.pos,null);
  }
  planRest(f,(x,y,z)=>{
    const type=world.getMeshType(x,y,z);
    return !!type&&!saplingForLeaf(type)&&solidBlock({type});
  });
  landing(f,treeObstacle);
  fallingTrees.push(f);
}
function looseCanopyLanding(x,y,z,canopy){
  if(!canopy)return treeObstacle(x,y,z);
  const type=world.getMeshType(x,y,z);
  return !saplingForLeaf(type)&&treeObstacle(x,y,z);
}
function treeLandingRows(f,reserved=null){
  const rows=landing(f,(x,y,z)=>reserved?.has([x,y,z].join())||looseCanopyLanding(x,y,z,f.canopy));
  if(f.canopy&&rows?.some(([x,y,z])=>treeObstacle(x,y,z)))return landing(f,(x,y,z)=>reserved?.has([x,y,z].join())||treeObstacle(x,y,z));
  return rows;
}
function releaseCanopyTimber(key){
  const rotation=timberAngles.get(key);if(!rotation)return;
  const [x,y,z]=key.split(',').map(Number),id=world.getMeshType(x,y,z);
  if(!world.loaded(x,z)||!saplingForLog(id)||!saplingForLeaf(world.getMeshType(x,y-1,z))||npcHomeContains(x,y,z,true)||!canRoomCoreEdit(x,y,z,null))return;
  const job=timberOwners.get(key),group=timberGroups.get(key)??newTimberGroup();
  for(const [dx,dz] of [[0,0],...axesNpc]){
    const a=x+dx,c=z+dz;
    if(!world.loaded(a,c)||(dx||dz)&&treeObstacle(a,y,c))continue;
    let floor=y;
    while(floor>Math.max(WORLD_FLOOR+1,y-13)&&!looseCanopyLanding(a,floor-1,c,true))floor--;
    const support=world.getMeshType(a,floor-1,c),b=getBlock(a,floor-1,c);
    if(y-floor<2||treeObstacle(a,floor,c)||!support||!solidBlock(b)||npcHomeContains(a,floor,c,true)||!canRoomCoreEdit(a,floor,c,id)||blockIntersectsPlayer(a,floor,c))continue;
    const [vx,vz,angle,gx,gy,gz]=rotation;
    const f={x:a,y,z:c,id,dx:vx,dz:vz,angle,age:0,leaves:[],parts:[{floor}],start:[vx,vz,angle,gx-dx,gy,gz-dz],group,canopy:true};
    releasingTimber=true;
    try{if(world.edit(x,y,z,null)===false)return;}finally{releasingTimber=false;}
    if(job?.owner.timberJob===job&&job){f.job=job;job.pending++;}
    fallingTrees.push(f);queueSave(false);return;
  }
}
function flattenIntersectingTimber(key){
  const rot=timberAngles.get(key);if(!rot)return false;
  const [x,y,z]=key.split(',').map(Number),pose=timberPose(rot,x,y,z),flatten=new Map();
  const tilted=r=>r[2]<Math.PI/2-.005||Math.abs(r[3])+Math.abs(r[4])+Math.abs(r[5])>.015;
  for(let a=Math.floor(x+rot[3])-3;a<=Math.floor(x+rot[3])+3;a++)
    for(let b=Math.floor(y+rot[4])-3;b<=Math.floor(y+rot[4])+3;b++)
      for(let c=Math.floor(z+rot[5])-3;c<=Math.floor(z+rot[5])+3;c++){
        const k=[a,b,c].join();if(k===key)continue;
        const other=timberAngles.get(k);if(!other||!tilted(rot)&&!tilted(other))continue;
        if(!world.loaded(a,c)||!timberOverlap(pose,timberPose(other,a,b,c)))continue;
        if(tilted(rot))flatten.set(key,[x,y,z]);
        if(tilted(other))flatten.set(k,[a,b,c]);
      }
  let changed=false;
  for(const [k,[a,b,c]] of flatten){
    const old=timberAngles.get(k),id=world.getMeshType(a,b,c);
    if(!old||!saplingForLog(id)||!world.loaded(a,c))continue;
    timberAngles.set(k,[old[0],old[1],Math.PI/2,0,0,0]);
    // Same cell, same inventory/block. Only renew its rendered mesh.
    world.edit(a,b,c,id);timberSeamChecks.add(k);changed=true;
  }
  if(changed)queueSave(false);
  return changed;
}
function stepTreeFalls(dt){
  for(let i=0;i<6&&timberSeamChecks.size;i++){
    const k=timberSeamChecks.values().next().value;timberSeamChecks.delete(k);flattenIntersectingTimber(k);
  }
  for(let i=0;i<4&&timberCanopyChecks.size;i++){
    const key=timberCanopyChecks.values().next().value;timberCanopyChecks.delete(key);releaseCanopyTimber(key);
  }
  if(timberChanges.length){
    const changes=timberChanges.splice(0);
    const loose=releaseTimber(changes,timberAngles,(x,y,z)=>{
      const id=world.getMeshType(x,y,z);
      return saplingForLog(id)?id:null;
    },treeObstacle,(x,y,z)=>{
      const type=world.getMeshType(x,y,z);
      return !!type&&!saplingForLeaf(type)&&solidBlock({type});
    });
    if(loose.length){
      releasingTimber=true;
      try{
        for(const f of loose){
          const k=[f.x,f.y,f.z].join(),job=timberOwners.get(k);
          f.group=timberGroups.get(k)??newTimberGroup();
          if(job&&job.owner.timberJob===job){f.job=job;job.pending++;}
          world.edit(f.x,f.y,f.z,null);
        }
        fallingTrees.push(...loose.reverse());
      }finally{releasingTimber=false;}
      queueSave(false);
    }
  }
  let sounded=false;
  for(let i=fallingTrees.length-1;i>=0;i--){
    const f=fallingTrees[i];
    const settled=advanceFall(f,dt);
    // Each leaf travels with the rotating trunk until it touches terrain.
    for(let j=f.leaves.length-1;j>=0;j--){
      const leaf=f.leaves[j],pose=fallPose(f,leaf,f.x,f.z);
      const x=f.x+Math.floor(pose[12]),z=f.z+Math.floor(pose[14]),y=Math.floor(pose[13]-.48);
      if(!settled&&y>0&&!world.getMeshType(x,y,z))continue;
      forestry.shedLeaf([x,Math.max(1,y+1),z],leaf.id);
      f.leaves.splice(j,1);
    }
    if(!settled)continue;
    const rows=treeLandingRows(f);
    if(!rows)continue;
    if(f.start&&12*f.age*f.age<f.y-f.parts[0].floor)continue;
    if(!f.start&&f.rest==null&&(f.contact==null||f.parts.some(p=>f.y-p.along-12*(f.age-f.contact)**2>p.floor)))continue;
    // Do not snap upward onto the player, or place a solid log inside them.
    if(rows.some(([x,y,z])=>blockIntersectsPlayer(x,y,z)))continue;
    for(const [x,y,z,id,rotation] of rows){
      world.edit(x,y,z,id);
      const k=[x,y,z].join();putTimberAngle(k,rotation);
      setTimberGroup(k,f.group??(f.group=newTimberGroup()));
      timberChanges.push({x,y,z,check:true});
      if(f.job&&!f.canopy)timberCanopyChecks.add(k);
      timberSeamChecks.add(k);
    }
    // Keep an exact grid-aligned proxy until the new buffer is published.
    for(const [x,y,z,id] of rows){
      const chunk=treeChunk(x,z);
      if(chunk)landedWood.push({x,y,z,id,chunk,epoch:chunk.meshEpoch});
    }
    if(f.job){
      const job=f.job;job.pending--;job.settleUntil=worldTime+.28;
      if(job.owner.timberJob===job)for(const [x,y,z] of rows){
        const k=[x,y,z].join();job.rows.set(k,{x,y,z});timberOwners.set(k,job);
      }
    }
    fallingTrees.splice(i,1);
    queueSave(false);
    if(!sounded)foley.play('place','wood',.55);
    sounded=true;
  }
}
// Save a settled snapshot without cutting the animation short on autosave.
function timberAnchorRows(groups,map){return [...new Set(groups.values())].flatMap(id=>{const r=map.get(id);return r?[[id,[r.x,r.y,r.z]]]:[];});}
function treeSaveRows(angles=new Map(),groups=new Map()){
  const rows=world.serialize();
  if(!fallingTrees.length)return rows;
  const key=([x,y,z])=>x+','+y+','+z;
  const edits=new Map(rows.map(row=>[key(row),row])),reserved=new Set();
  for(const f of [...fallingTrees].reverse()){
    const projected=treeLandingRows({...f,parts:f.parts.map(p=>({...p}))},reserved);
    if(!projected)throw Error('No landing space for tree');
    for(const row of projected){
      reserved.add(key(row));edits.set(key(row),row.slice(0,4));angles.set(key(row),row[4]);if(f.group)groups.set(key(row),f.group);
    }
  }
  return [...edits.values()];
}
function restoreForestry(edits){let state=null;try{state=JSON.parse(gameStorage.getItem(forestrySaveKey())??'null');}catch{}forestry.load(state,edits);
  timberAngles.clear();timberOwners.clear();clearTimberGroups();
  if(Array.isArray(state?.angles))for(const entry of state.angles){
    if(!Array.isArray(entry))continue;
    const [key,a]=entry;
    if(typeof key!=='string'||!Array.isArray(a)||a.length!==6||!a.every(Number.isFinite))continue;
    if(![0,1,-1].includes(a[0])||Math.abs(a[0])+Math.abs(a[1])!==1||a.slice(2).some(n=>Math.abs(n)>2))continue;
    const [x,y,z]=key.split(',').map(Number);
    if(saplingForLog(world.getEdit(x,y,z)?.type)){
      putTimberAngle(key,a);
      if(!roomWorld&&(a[2]<Math.PI/2||Math.abs(a[3])+Math.abs(a[4])+Math.abs(a[5])>.015)){timberChanges.push({x,y,z,check:true});timberSeamChecks.add(key);}
    }
  }
  if(Array.isArray(state?.piles))for(const row of state.piles.slice(0,timberAngles.size)){
    if(Array.isArray(row)&&timberAngles.has(row[0])&&typeof row[1]==='string'&&/^[a-z0-9-]{1,48}$/.test(row[1]))setTimberGroup(row[0],row[1]);
  }
  for(const [rows,map] of [[state?.pileRoots,timberGroupRoots],[state?.pileEdges,timberGroupEdges]]){
    if(Array.isArray(rows))for(const row of rows.slice(0,timberGroupCells.size)){
      if(!Array.isArray(row)||!timberGroupCells.has(row[0])||!Array.isArray(row[1])||row[1].length!==3||!row[1].every(Number.isSafeInteger)||!validRoomCell(...row[1]))continue;
      const [x,y,z]=row[1];map.set(row[0],{x,y,z});
    }
  }
}
const routeStatus=document.querySelector('#route-status'),routeGuide=document.querySelector('#route-guide');
const routeCompass=document.querySelector('#route-compass');
const waypointRoute=makeWaypointRoute({
  maxY:WORLD_CEILING,loaded:world.loaded,
  top:(x,z)=>world.getTop(x,z,id=>id&&!BLOCK_BY_ID.get(id)?.plant&&!BLOCK_BY_ID.get(id)?.fluid),
  clear:(x,y,z)=>{const b=getBlock(x,y,z);return !b||doorIsOpen(b.type)||!solidBlock(b)&&!BLOCK_BY_ID.get(b.type)?.fluid;},
  support:(x,y,z)=>{const b=getBlock(x,y,z);return solidBlock(b)&&!isDoor(b.type)&&!BLOCK_BY_ID.get(b.type)?.partial;},
  canClimb:(from,to)=>{
    const plan=planMantle({x:from.x+.5,y:from.y+.002,z:from.z+.5,grounded:true},
      to.x-from.x,to.z-from.z,playerCollides);
    return !!plan&&Math.abs(plan.top-to.y)<.08;
  },
});
function currentNavigationPin(){
  const mark=waypointRoute.mark;
  if(!mark?.coreKey)return mark;
  const pin=coreRows().find(p=>p.coreKey===mark.coreKey);
  return pin&&!pin.hidden&&showWorldPing(pin,player)?pin:null;
}
function tickNavigation(time){
  const visible=started&&playing&&hudVisible&&!isDead()&&!debugFlight&&!!worldMap?.routeVisible;
  const pin=visible?currentNavigationPin():null;
  routeGuide.hidden=!pin;
  if(!pin)return;
  waypointRoute.update(player,time);
  routeCompass.hidden=waypointRoute.status==='arrived'&&!pin.liveCenter;
  const label={searching:'Finding a path',ready:'Follow the line',partial:'Route continues as terrain loads',blocked:'No walkable route',limit:'Outside search area',distant:'Beyond loaded terrain',arrived:'Arrived'}[waypointRoute.status];
  const [x,y,z]=pinCenter(pin);
  const altitude=pin.liveCenter?y:pin.y??player.y;
  const distance=Math.round(Math.hypot(x-player.x,altitude-player.y,z-player.z));
  const message=pin.name+' / '+(label==='Arrived'?label:distance+' m / '+label);
  if(routeStatus.textContent!==message)routeStatus.textContent=message;
}
const ambientWaterAt=(x,y,z)=>y-Math.floor(y)<world.waterSurface(Math.floor(x),Math.floor(y),Math.floor(z));
const waterAt=(x,y,z)=>vehicleWaterOverride(platformDemo,x,y,z)??ambientWaterAt(x,y,z);
const lavaAt=(x,y,z)=>{const cellY=Math.floor(y);return y-cellY<world.lavaSurface(Math.floor(x),cellY,Math.floor(z));};
const CABIN_PROBES=[[2,0],[-2,0],[0,2],[0,-2],[4,0],[-4,0],[0,4],[0,-4],[8,0],[-8,0],[0,8],[0,-8],[12,0],[-12,0],[0,12],[0,-12]];
function nearbyWaterPoint(eye,cabin){
  if(ambientWaterAt(...eye))return eye;
  if(cabin)for(const [dx,dz] of CABIN_PROBES){
    const p=[eye[0]+dx,eye[1],eye[2]+dz];
    if(ambientWaterAt(...p))return p;
  }
  return null;
}
function visibleExteriorMote(x,y,z){
  const v=platformDemo;
  if(!v?.renderVegetationMask?.size)return true;
  const e=v.extent,reach=Math.hypot(Math.max(Math.abs(e[0]),Math.abs(e[3]))+.5,Math.max(Math.abs(e[1]),Math.abs(e[4])),Math.max(Math.abs(e[2]),Math.abs(e[5]))+.5)+1;
  if(Math.abs(x-v.x)>reach||Math.abs(z-v.z)>reach||Math.abs(y-v.y)>reach)return true;
  const [a,b,c]=vehicleLocal(v,x,y,z);
  for(let i=Math.floor(a-.27);i<=Math.floor(a+.27);i++)
    for(let j=Math.floor(b-.27);j<=Math.floor(b+.27);j++)
      for(let k=Math.floor(c-.27);k<=Math.floor(c+.27);k++)
        if(v.renderVegetationMask.has(i+','+j+','+k))return false;
  return true;
}
const exteriorSwimWater=(x,y,z)=>ambientWaterAt(x,y,z)&&visibleExteriorMote(x,y,z);
let nextWaterTick=0,nextLavaTick=0,nextLavaSave=0,nextHeatDamage=0;
const lavaSaveKey=()=>worldSlotKey(WORLD_SAVE_FIELDS[mode+'LavaFlow']);
let debugFlight=null,playerStepRamp=null,creativeFlying=false;
const runMomentum=createRunMomentum();
const landingTiming=createLandingTiming();
let mantle=null,hatchClimb=null,activeLadder=null,ladderPhase=0,mantleHold=0,vanillaPoseHistory={},cpmVisualTilt=0,lastTiltModel=null;
function clearRunAndMantle(){clearTraversal(traversal,true);resetActionMovement();runMomentum.reset();mantle=hatchClimb=activeLadder=null;ladderPhase=0;mantleHold=0;landingTiming.reset();vanillaPoseHistory={};}
const flightTap=createFlightToggle();
const keyBindings=()=>gameOptions.values.bindings;

const gameCode=event=>gameOptions.translate(event);
const forwardDown=()=>pressed.has('KeyW');
const sneakKeyName=()=>gameOptions.keyName('KeyC');
function paintKeyboardMode(reset=true){
  if(reset){pressed.clear();heldKeyboard.clear();flightTap.reset();}
}
let lastChunkWindow='',vistaDrawCount=0,terrainSectionCull=true,terrainWallCull=null;
const stableWallTypes=new Set(["stone","cobble","dirt","grass","bedrock","granite","andesite","diorite","slate","limestone","sandstone","sand","gravel","clay","terracotta"]);
const wallOcclusion=makeWallOcclusion((x,y,z)=>{
  const c=world.chunks.get(chunkCoord(x)+","+chunkCoord(z));
  if(!c?.meshReady||c.dirty||(c.lodAlpha??1)<1||meshEditGroups.has(c))return false;
  const id=world.getMeshType(x,y,z);
  if(!stableWallTypes.has(id)||customAssetModels.has(id)||cubeTextureIds.has(id)||world.fractureStyleAt(x,y,z,id))return false;
  for(const {name} of FACE_LIST){
    const tile=terrainFaceTile(textureForFace(id,name),name,x,y,z,id).name;
    if(!opaqueAtlasTiles.has(tile))return false;
  }
  return true;
});
const terrainCommandCache=new WeakMap();
const retiringTerrain=new Map();
const renderRadius=()=>effectiveDetailedChunks(gameOptions.values.renderDistance,Boolean(touch?.enabled),Boolean(roomWorld));
let vertexBindingsStale=false;
function releaseWorldBuffer(buffer){terrainSubmission.release(buffer);gl.deleteBuffer(buffer);vertexBindingsStale=true;}
function disposeChunk(c){
  const group=meshEditGroups.get(c);if(group){group.chunks.delete(c);meshEditGroups.delete(c);if(!group.chunks.size)pendingMeshEdits.delete(group);}
  if(c.buffer){releaseWorldBuffer(c.buffer);meshRevision++;}if(c.nearIndex)gl.deleteBuffer(c.nearIndex);if(c.waterBuffer)releaseWorldBuffer(c.waterBuffer);}
const chunkPrime=createChunkPrime((navigator.hardwareConcurrency??4)>=4);
let chunkPrimeMode=null,chunkPrimeIdentity=null,streamLeadX=0,streamLeadZ=0,lastStreamX=null,lastStreamZ=null;
let genIdleHandle=null,nextIdleGen=0;
function clearChunks(){
  if(genIdleHandle!==null)cancelIdleCallback(genIdleHandle);
  genIdleHandle=null;nextIdleGen=0;
  chestFlights.length=chestNotices.length=0;clearChestTransferBadges();portableTables.clear();timberAngles.clear();timberOwners.clear();clearTimberGroups();timberChanges.length=fallingTrees.length=landedWood.length=0;
  portalWarm=null;for(const w of portalNeighborhoods.values()){w.prime.clear();w.vista?.dispose();}
  portalNeighborhoods.clear();portalStreamKeys.clear();portalSlots.fill(null);
  portalHeldChunks.clear();portalCooldown=portalBlockedHint=portalHandoffUntil=portalBridgeUntil=0;portalRenderer?.release();
  chunkPrime.clear();chunkPrimeMode=chunkPrimeIdentity=null;lastStreamX=lastStreamZ=null;streamLeadX=streamLeadZ=0;
  swimMotes.clear();
  digProgress.clear();digCracks.clear();
  actorLightRegions.clear();
  automaticDoors.reset();nextAutoDoorTick=0;autoPlayerSince.clear();
  clearStationDisplays();doorSwings.clear();chestLids.clear();activeChestLids=[];chestMenuSound=false;for(const buffer of movingDoorBuffers.values())releaseWorldBuffer(buffer);movingDoorBuffers.clear();
  for(const c of world.chunks.values())disposeChunk(c);
  world.clearLoadedChunks();
  for(const c of retiringTerrain.values())disposeChunk(c);retiringTerrain.clear();
  terrainVista?.clear();
  lastChunkWindow='';nextWaterTick=nextLavaTick=nextLavaSave=nextHeatDamage=0;
}
function loadWorldEdits(){
  signText.load([]);if(!inRoomSave())try{signText.load(JSON.parse(gameStorage.getItem(signSaveKey())||"[]"));}catch{}
  archivedEdits=[];
  portalIndex.load([]);
  try{
    const raw=gameStorage.getItem(worldKey());
    for(const row of JSON.parse(raw||'[]')){
      if(row?.rig===1){restoreRig(row);continue;}
      if(!Array.isArray(row))continue;
      const [x,y,z,type,scar]=row;
      if([x,y,z].every(Number.isSafeInteger)&&(type===null||BLOCK_BY_ID.has(type))){
        if(inBuildRange(y))world.edit(x,y,z,type,scar);
        else archivedEdits.push(row);
      }
    }
  }catch{showToast('Could not read saved world edits');}
  try{if(!inRoomSave())world.restoreLava(JSON.parse(gameStorage.getItem(lavaSaveKey())||'[]'));}catch{}
  try{if(!inRoomSave())portalIndex.load(JSON.parse(gameStorage.getItem(portalSlot())||'[]'),true);}catch{}
}
function generateWorld(){
  separateHighlands=!activeWorld&&primaryProfile(mode)==='legacy';
  const anchorKey=anchorStorageKey();
  let anchors=[];
  if(!activeWorld)try{
    const prior=localStorage.getItem(anchorKey);
    anchors=prior?JSON.parse(prior):protectOldChunks(JSON.parse(gameStorage.getItem(worldKey())||'[]'));
    if(!Array.isArray(anchors))anchors=[];
    if(!prior)localStorage.setItem(anchorKey,JSON.stringify(anchors));
  }catch{try{anchors=protectOldChunks(JSON.parse(gameStorage.getItem(worldKey())||'[]'));}catch{anchors=[];}}
  worldAnchors=activeWorld?.roomAnchors??anchors;
  profile=overworldProfile(worldAnchors,activeWorld?.seed,activeWorld?.generation);
  loadWorldEdits();
  const rows=world.serialize();worldMap?.reset(rows);restoreForestry(rows);
  player.x=7.5;player.z=.5;player.y=groundHeight(7,0)+1.001;
  updateChunkWindow();
}
let titlePanorama=false,titleYaw=0;
let titlePortrait=null,titlePortraitRetry=0,titleSite=null;
const titleSiteStorage='wtf-last-title-site-v1';
const titlePortraitSites=[];
for(let z=-12;z<=12;z+=2)for(let x=-12;x<=12;x+=2)titlePortraitSites.push([x,z]);
titlePortraitSites.sort(([x,z],[a,b])=>x*x+z*z-a*a-b*b);
function titlePortraitEye(p,yaw){return [p.x+Math.sin(yaw)*p.distance,p.y+1.22,p.z+Math.cos(yaw)*p.distance];}
function findTitlePortrait(){
  // Resolve against loaded blocks, not the nominal terrain height alone:
  // reject water, foliage, overhangs, and a blocked camera-to-feet line.
  const blocked=(x,y,z)=>{
    x=Math.floor(x);z=Math.floor(z);
    if(!world.loaded(x,z))return true;
    const b=getBlock(x,Math.floor(y),z),m=BLOCK_BY_ID.get(b?.type);
    return !!b&&(!m?.plant||m?.fluid);
  };
  for(const [dx,dz] of titlePortraitSites){
    const x=(titleSite?.x??7)+dx,z=(titleSite?.z??0)+dz;
    if(!world.loaded(x,z))continue;
    const y=groundHeight(x,z)+1;
    const floor=getBlock(x,y-1,z),material=BLOCK_BY_ID.get(floor?.type);
    if(!solidBlock(floor)||material?.partial||material?.cutout||material?.rock||
      blocked(x,y,z)||blocked(x,y+1,z)||blocked(x,y+2,z))continue;
    const point={x:x+.5,y:y+.002,z:z+.5,distance:3.45,yaw:0};
    for(let side=0;side<12;side++){
      point.yaw=(titleSite?.yaw??0)+side*Math.PI/6;
      const clear=[-.13,0,.13].every(offset=>{
        const [ex,ey,ez]=titlePortraitEye(point,point.yaw+offset);
        for(let i=0;i<=16;i++){
          const t=i/16,px=ex+(point.x-ex)*t,pz=ez+(point.z-ez)*t;
          if(blocked(px,ey+(point.y+.12-ey)*t,pz)||blocked(px,ey+(point.y+2.25-ey)*t,pz))return false;
        }
        return true;
      });
      if(clear)return point;
    }
  }
  return null;
}

const titleRotationRate=2*Math.PI/110;
const titleReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function prepareTitlePanorama(){
  titlePanorama=true;
  titleYaw=0;
  titlePortrait=null;titlePortraitRetry=0;
  platformDemo=null;
  clearChunks();
  world.clearEdits();
  worldAnchors=[];
  profile=overworldProfile([],'fallen-capital',CITY_TERRAIN);
  let previous=titleSite?.id;
  try{previous=localStorage.getItem(titleSiteStorage)??previous;}catch{}
  titleSite=nextCityTitleSite(previous);
  try{localStorage.setItem(titleSiteStorage,titleSite.id);}catch{}
  player.x=titleSite.x+.5;player.z=titleSite.z+.5;player.y=CITY_GROUND+1.002;
  // Prime the collision neighborhood first, then verify the actual floor and
  // sightline; don't start with a camera stuck inside a procedural building.
  updateChunkWindow();
  titleYaw=titleSite.yaw;
  titlePortrait=findTitlePortrait();
  if(titlePortrait){player.x=titlePortrait.x;player.z=titlePortrait.z;player.y=titlePortrait.y;titleYaw=titlePortrait.yaw;}
}
let vehicleChunkWindow=null;
function keepUnattendedVehicleChunks(cx,cz,radius){
  const v=platformDemo;
  if(!v?.assembled||!v.running||!v.pilot&&!v.netPilot&&!v.arrivalDrop&&!v.landingGuard&&(!helmLatches(v)||!v.helmTrim?.power&&!v.helmTrim?.turn))return null;
  const [x,z]=[chunkCoord(v.x),chunkCoord(v.z)];
  const reach=1+Math.ceil(Math.max(0,(v.turnRadius??1)-1)/CHUNK_SIZE);
  const stamp=[cx,cz,radius,x,z,reach].join(',');
  if(vehicleChunkWindow?.v!==v||vehicleChunkWindow.stamp!==stamp){
    const list=[];
    for(let dx=-reach;dx<=reach;dx++)for(let dz=-reach;dz<=reach;dz++){
      if(Math.max(Math.abs(cx-x-dx),Math.abs(cz-z-dz))>radius)list.push([x+dx,z+dz,dx*dx+dz*dz]);
    }
    list.sort((a,b)=>a[2]-b[2]);
    vehicleChunkWindow={v,stamp,list,keep:new Set(list.map(([a,b])=>a+','+b))};
  }
  // One extra terrain-data chunk per frame, not another full render range.
  for(const [a,b] of vehicleChunkWindow.list)if(!world.chunks.has(a+','+b)){world.ensure(a,b);break;}
  return vehicleChunkWindow.keep;
}
function updateChunkWindow(){
  // The loading job prepares the final spawn neighborhood; don't stream
  // around a temporary position before a saved position is restored.
  if(worldLoad)return;
  const focus=rigPick?.camera??player,x=chunkCoord(focus.x),z=chunkCoord(focus.z),radius=renderRadius();
  const id=x+','+z+','+radius;
  let keep=keepUnattendedVehicleChunks(x,z,radius);
  if(localPortals()&&portalStreamKeys.size){
    keep=new Set(keep);for(const k of portalStreamKeys){const c=world.chunks.get(k);if(c&&Math.max(Math.abs(c.cx-x),Math.abs(c.cz-z))>radius)keep.add(k);}
  }
  if(portalHeldChunks.size){
    const now=performance.now();keep=new Set(keep);
    for(const [key,end] of portalHeldChunks){
      if(end<now){portalHeldChunks.delete(key);continue;}
      const [a,b]=key.split(',').map(Number);
      if(Math.max(Math.abs(a-x),Math.abs(b-z))>radius)keep.add(key);
    }
  }
  const warm=pendingVehicleJump??observedVehicleJump;
  if(warm?.keep.size){keep=new Set(keep);for(const k of warm.keep){const [a,b]=k.split(',').map(Number);if(Math.max(Math.abs(a-x),Math.abs(b-z))>radius)keep.add(k);}}
  if(rigPick){keep??=new Set();for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const a=chunkCoord(player.x)+dx,b=chunkCoord(player.z)+dz;if(Math.max(Math.abs(a-x),Math.abs(b-z))>radius)keep.add(a+','+b);}}
  if(id===lastChunkWindow&&world.chunks.size===(2*radius+1)**2+(keep?.size??0)&&
     (!keep||[...keep].every(k=>world.chunks.has(k))))return;
  if(id!==lastChunkWindow){
    // Guarantee a 3x3 collision neighborhood immediately at spawn or at a seam.
    const samePrime=chunkPrimeMode?.mode===mode&&chunkPrimeMode?.profile===profile;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const a=x+dx,b=z+dz;
      if(!world.chunks.has(a+','+b))world.ensure(a,b,samePrime?chunkPrime.take(a+','+b):null);
    }
    lastChunkWindow=id;
  }
  const canRetire=started&&terrainVista&&worldVistaRadius(radius);
  if(lastStreamX!==null&&(lastStreamX!==x||lastStreamZ!==z)){
    if(Math.abs(x-lastStreamX)+Math.abs(z-lastStreamZ)<=3){
      streamLeadX=Math.max(-2,Math.min(2,(x-lastStreamX)*2));
      streamLeadZ=Math.max(-2,Math.min(2,(z-lastStreamZ)*2));
    }else streamLeadX=streamLeadZ=0;
  }
  lastStreamX=x;lastStreamZ=z;
  if(chunkPrimeMode?.mode!==mode||chunkPrimeMode?.profile!==profile){
    chunkPrimeMode={mode,profile};chunkPrimeIdentity=chunkPrimeMode;
  }
  const warmed=started&&!touch?.enabled&&chunkPrime.move(x,z,radius,chunkPrimeIdentity,()=>({
    name:profile?.name??profile,seed:profile?.seed,generation:profile?.generation,anchors:worldAnchors,mode
  }));
  // Optional camera lead only reorders the existing worker window.
  // Collision, urgent mesh jobs and per-frame budgets stay unchanged.
  const viewLead=warmed&&!rigPick&&glParams.get('chunkLead')==='camera';
  const heading=focus.yaw??player.yaw;
  const streamX=viewLead?2*Math.round(Math.sin(heading)):streamLeadX;
  const streamZ=viewLead?-2*Math.round(Math.cos(heading)):streamLeadZ;
  for(const c of world.stream(focus.x,focus.z,radius,warmed?4:2,keep,warmed?{pool:chunkPrime,
    x:streamX,z:streamZ,sync:true}:null)){
    if(canRetire&&c.meshReady&&c.lodAlpha!==0&&Math.max(Math.abs(c.cx-x),Math.abs(c.cz-z))<=radius+1){
      const previous=retiringTerrain.get(c.id);if(previous)disposeChunk(previous);
      c.lodAlpha??=1;c.retiringAt=performance.now();retiringTerrain.set(c.id,c);
    }else disposeChunk(c);
  }
}
function stepChunkPresentation(dt){
  const now=performance.now(),radius=renderRadius();
  const enabled=started&&terrainVista&&worldVistaRadius(radius,now);
  const x=chunkCoord(player.x),z=chunkCoord(player.z);
  for(const [id,old] of retiringTerrain){
    const live=world.chunks.get(id);
    if(live?.meshReady){
      live.lodAlpha=old.lodAlpha;
    }else if(enabled&&retiringTerrain.size<=80&&Math.max(Math.abs(old.cx-x),Math.abs(old.cz-z))<=radius+1&&now-old.retiringAt<1800){
      if(!live&&terrainVista.hasTile(old.cx,old.cz))old.lodAlpha=advanceChunkFade(old.lodAlpha,0,dt);
      if(old.lodAlpha>0)continue;
    }
    retiringTerrain.delete(id);disposeChunk(old);
  }
  for(const c of world.chunks.values())if(c.meshReady){
    if(!enabled){c.lodAlpha=1;continue;}
    if(c.lodAlpha===undefined){
      c.lodAlpha=Math.max(Math.abs(c.cx-x),Math.abs(c.cz-z))<=1||!terrainVista.hasTile(c.cx,c.cz)?1:0;
    }else if(c.lodAlpha<1)c.lodAlpha=advanceChunkFade(c.lodAlpha,1,dt);
  }
}
const terrainWork=new WeakMap(),waterWork=new WeakMap();
const meshEditGroups=new WeakMap(),pendingMeshEdits=new Set(),meshUrgent=new WeakSet();
function prioritizeMeshEdit(x,z){
  const cx=chunkCoord(x),cz=chunkCoord(z),lx=x-cx*CHUNK_SIZE,lz=z-cz*CHUNK_SIZE;
  const loaded=[[cx,cz]];
  if(lx===0||lx===CHUNK_SIZE-1)loaded.push([cx+(lx===0?-1:1),cz]);
  if(lz===0||lz===CHUNK_SIZE-1)loaded.push([cx,cz+(lz===0?-1:1)]);
  const chunks=loaded.map(([a,b])=>world.chunks.get(a+','+b)).filter(c=>c?.meshReady);
  for(const c of chunks)meshUrgent.add(c);
  if(chunks.length<2)return;
  // Publish matching seam faces together. Until then both chunks keep the
  // old geometry, so there is never a frame with only one half of the edit.
  const linked=new Set(chunks.map(c=>meshEditGroups.get(c)).filter(Boolean));
  const [first,...rest]=linked;
  const group=first??{chunks:new Map()};
  for(const old of rest){
    for(const [c,stage] of old.chunks){group.chunks.set(c,stage);meshEditGroups.set(c,group);}
    pendingMeshEdits.delete(old);
  }
  for(const c of chunks){group.chunks.set(c,null);meshEditGroups.set(c,group);}
  pendingMeshEdits.add(group);
}
function publishMeshEdits(){
  for(const group of pendingMeshEdits){
    if([...group.chunks].some(([c,stage])=>!stage||c.dirty||stage.epoch!==c.meshEpoch))continue;
    for(const [c,stage] of group.chunks){
      installChunkGeometry(c,stage);
      meshEditGroups.delete(c);meshUrgent.delete(c);
    }
    pendingMeshEdits.delete(group);
  }
}
function rebuildNearbyChunks(limit,candidates=meshQueueLegacy?world.chunks.values():world.meshCandidates(),budgetMs=4){
  const deadline=performance.now()+budgetMs;
  const focus=rigPick?.camera??player,x=chunkCoord(focus.x),z=chunkCoord(focus.z);
  const distance=c=>(c.cx-x)**2+(c.cz-z)**2;
  const dirty=[];let backlog=0;
  const yaw=focus.yaw??player.yaw,aimX=Math.sin(yaw)*2.25,aimZ=-Math.cos(yaw)*2.25;
  if(limit<=8){
    const priority=[];
    for(const c of candidates){
      if(!c.dirty&&!c.liquidDirty)continue;
      backlog++;
      const d=distance(c);
      // Finish edits and adjacent collision chunks first, then spend the
      // remaining visual budget slightly ahead of the viewing direction.
      const score=(d<=2?d:d-(aimX*(c.cx-x)+aimZ*(c.cz-z))*.8)-(c.dirty&&meshUrgent.has(c)?1e12:0)+(d>2?4:0);
      let i=priority.length;
      if(i>=limit&&score>=priority[i-1])continue;
      while(i>0&&score<priority[i-1])i--;
      priority.splice(i,0,score);dirty.splice(i,0,c);
      if(dirty.length>limit){priority.pop();dirty.pop();}
    }
  }else{
    for(const c of candidates)if(c.dirty||c.liquidDirty)dirty.push(c);
    dirty.sort((a,b)=>Number(b.dirty&&meshUrgent.has(b))-Number(a.dirty&&meshUrgent.has(a))||distance(a)-distance(b));
    backlog=dirty.length;
  }
  for(let i=0;i<Math.min(limit,dirty.length);i++){
    const c=dirty[i];
    for(let terrain=c.dirty;;terrain=false){
      const queue=terrain?terrainWork:waterWork;
      const revision=terrain?c.meshEpoch:c.waterEpoch;
      let job=queue.get(c);
      if(!job||job.revision!==revision){
        job={revision,steps:terrain?rebuildChunkMesh(c):rebuildLiquidMesh(c)};
        queue.set(c,job);
      }
      do{
        if(job.steps.next().done){queue.delete(c);break;}
        if(performance.now()>=deadline)return backlog;
      }while(true);
      // Finish a first-time wet chunk only using the remaining slice. Keep
      // atomic edit groups and already published water on the normal path.
      if(!(finishWetChunkInSlice&&terrain&&!c.dirty&&!c.meshReady&&c.liquidDirty&&
        !meshEditGroups.has(c)&&deadline-performance.now()>=1.25))break;
    }
    if(performance.now()>=deadline)break;
  }
  return backlog;
}

let meshIdlePending=false;
function queueIdleMeshes(backlog){
  if(meshIdlePending||backlog<3||!started||!playing||touch?.enabled||document.hidden||
    (navigator.hardwareConcurrency??4)<4||typeof requestIdleCallback!=='function')return;
  // Optional work only: do not give idle jobs a timeout that could force
  // them onto a busy frame. The fixed foreground slice handles all edits.
  meshIdlePending=true;
  requestIdleCallback(deadline=>{
    meshIdlePending=false;
    if(!started||!playing||worldLoad||document.hidden||worldMap?.isOpen)return;
    const budget=Math.min(2.2,deadline.timeRemaining()-1.75);
    if(budget<.65)return;
    const startedAt=measureFrame?performance.now():0;
    const uploadBefore=frameCosts.upload;
    rebuildNearbyChunks(2,undefined,budget);
    if(measureFrame)meshMs=Math.max(meshMs,performance.now()-startedAt-(frameCosts.upload-uploadBefore));
  });
}

function canPrefetchChunks(){
  return started&&playing&&!worldLoad&&!debugFlight&&!rigPick&&!touch?.enabled&&!document.hidden&&
    !worldMap?.isOpen&&!liveWorldMenu()&&ui.pause.hidden&&chunkPrimeMode?.mode===mode&&chunkPrimeMode?.profile===profile;
}
function queueIdleGeneration(backlog){
  const now=performance.now();
  if(backlog>=3||genIdleHandle!==null||now<nextIdleGen||typeof requestIdleCallback!=='function'||!canPrefetchChunks())return;
  nextIdleGen=now+240;
  genIdleHandle=requestIdleCallback(deadline=>{
    genIdleHandle=null;
    if(deadline.timeRemaining()<5||!canPrefetchChunks())return;
    const x=chunkCoord(player.x),z=chunkCoord(player.z),r=renderRadius();
    if(lastChunkWindow!==[x,z,r].join(',')||world.chunks.size<(2*r+1)**2)return;
    for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)if(!world.chunks.has((x+dx)+','+(z+dz)))return;
    const aim=cameraDirection(),vx=player.velocityX,vz=player.velocityZ;
    const [ax,az]=Math.hypot(vx,vz)>1?[vx,vz]:[aim[0],aim[2]];
    const n=r+1,tiles=[];
    for(let dz=-n;dz<=n;dz++)for(let dx=-n;dx<=n;dx++){
      if(Math.max(Math.abs(dx),Math.abs(dz))!==n||ax*dx+az*dz<=0)continue;
      tiles.push([x+dx,z+dz,(dx*dx+dz*dz)-.9*(ax*dx+az*dz)]);
    }
    tiles.sort((a,b)=>a[2]-b[2]);
    chunkPrime.requestAhead(tiles,id=>world.chunks.has(id));
  });
}

function requestPointer() {
  if(touch?.enabled||avatarDialog.open||npcOrder.isOpen||worldMap?.isOpen)return;
  try {
    const result = canvas.requestPointerLock?.();
    if (result?.catch) result.catch(() => showToast('Pointer capture unavailable · drag to look'));
  } catch {
    showToast('Pointer capture unavailable · drag to look');
  }
}

function jump(tryDeploy=true) {
  if(!playing||debugFlight||creativeFlying||platformDemo?.pilot||waterContact(player,waterAt).wet)return;
  if(playerStepRamp||mantle||hatchClimb||traversal.wall||traversal.armed)return;
  const support=rigOnDeck(platformDemo,player)?platformDemo:null;
  if(beginJump(player)){riderLaunch=support;inheritRiderMotion(support);movementPose.jump();}
  else if(tryDeploy&&beginGlide(player,cpmElytra.checked))showToast('Elytra deployed');
}
function jumpInput(repeat=false){
  if(platformDemo?.pilot)return;
  if(!started||!playing||debugFlight){flightTap.reset();return;}
  if(traversalReady()){
    if(repeat)return; // A held key is never a second press.
    if(traversal.wall){leaveGrip(traversal,player,true);movementPose.jump();flightTap.reset();return;}
    if(!player.grounded&&!traversal.spent&&!player.sneaking){
      const close=!!findGripWall(player,cameraDirection(),gripRay,PLAYER_RADIUS);
      if(traversal.rope||close||mode==='survival'&&!cpmElytra.checked){
        traversal.armed=true;flightTap.reset();return;
      }
    }
  }
  if(mode==='creative'&&!repeat&&flightTap.tap(performance.now())){
    creativeFlying=!creativeFlying;
    player.grounded=player.sprinting=player.sneaking=player.gliding=false;
    player.jumpOrigin=null;player.verticalTick=.05;playerStepRamp=null;clearRunAndMantle();
    player.velocityY=0;resetPlayerImpulse(player);movementPose.reset();cpmLocomotion.reset();if(!creativeFlying)movementPose.jump();
    showToast(creativeFlying?'Flight on':'Flight off');
    return;
  }
  if(!repeat)noteTitleHint('climb');
  jump(!repeat);
}
function paintGlideTest(){glideTestButton.disabled=!cpmElytra.checked;}
function launchGlideTest(){
  if(!started||mode==='survival'||!cpmElytra.checked)return;
  creativeFlying=false;flightTap.reset();
  let height=player.y+16;
  while(height<=player.y+24&&playerCollides(player.x,height,player.z,PLAYER_HEIGHT))height++;
  if(height>player.y+24){showToast('No clear launch point above you');return;}
  if(animationMenu.open)closeAnimationMenu();
  player.y=height;player.grounded=player.gliding=player.sneaking=false;
  player.jumpOrigin=null;player.velocityX=player.velocityZ=0;player.velocityY=-2;
  player.verticalTick=.05;movementPose.reset();cpmLocomotion.reset();player.airPose='idle';pressed.clear();
  showToast('Resume, then press Jump to deploy Elytra');
}

let touch,gameChat,worldMap,chatRelock=false,chatUnlockPending=false,mapRelock=false,mapUnlockPending=false;
let titleHintAction=null;
function noteTitleHint(kind){
  titleHintAction={kind,at:performance.now()};
}
const titleEcho=createTitleEcho({
  enabled:()=>started&&!roomWorld&&!isDead(),
  indicator:document.querySelector('#title-echo'),
  keyName:code=>gameOptions.keyName(code),
  hintContext:()=>titleHintAction&&performance.now()-titleHintAction.at<45000
    ?titleHintAction.kind:mode==='survival'?(heldStack(selectedSlot)?'throw':'craft'):'map',
});
function installGameChat(){
  const localOnly=()=>{if(!started||isDead())throw Error('Open a world first.');};
  const survivalOnly=()=>{localOnly();if(mode!=='survival')throw Error('Carried inventory only exists in Survival.');};
  const clockLabel=()=>mode==='survival'?dayLabel(dayClock.seconds):dayLabel(creativeMinute===null?DAY_LENGTH*.24:daySecondForMinute(creativeMinute)).slice(8);
  const api={
    placeStructure(kind){
      localOnly();
      const [cx,cz]=nearCoreDestination(11);
      const direction=Math.round(player.yaw/(Math.PI/2));
      const dx=-Math.round(Math.sin(direction*Math.PI/2)),dz=Math.round(Math.cos(direction*Math.PI/2));
      const ground=new Map();
      let low=Infinity,level=-Infinity;
      for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++){
        const x=cx+u*dz+v*dx,z=cz-u*dx+v*dz;
        if(!validRoomCell(x,1,z))throw Error('Move away from the world edge.');
        world.ensure(chunkCoord(x),chunkCoord(z));
        const top=world.getTop(x,z);
        ground.set(u+','+v,top);low=Math.min(low,top);level=Math.max(level,top);
      }
      if(low<1||level-low>4||!inBuildRange(level+12))throw Error('Aim toward a level, open patch of ground.');
      const rows=[];
      function put(u,v,h,type){rows.push([cx+u*dz+v*dx,level+h,cz-u*dx+v*dz,type]);}
      for(let u=-4;u<=4;u++)for(let v=-4;v<=4;v++)
        for(let h=ground.get(u+','+v)-level+1;h<=0;h++)put(u,v,h,'gravel');
      buildMedievalSite(kind,put);
      writeRigWorld(rows);
      if(!saveWorld(false))throw Error('Structure placed for this session. Browser storage could not save it.');
      return 'Placed '+kind+' at '+[cx,level,cz].join(' ')+'.';
    },
    platform(action){localOnly();return platformCommand(action);},
    getTime(){localOnly();return clockLabel();},
    setTime(minute){
      localOnly();
      if(mode==='survival'){
        if(!dayClock.setMinute(minute))throw Error('Could not save the time.');
        if(!nightAt(dayClock.seconds)){mobs.reset();drawGloam?.clear?.();artCorpses.length=0;currentMob=null;}
      }else{
        try{survivalStorage.setItem(CREATIVE_CLOCK_KEY,JSON.stringify(minute));}catch{throw Error('Could not save the time.');}
        creativeMinute=minute;clockHud.hidden=!hudVisible;
      }
      paintClock();return clockLabel();
    },
    killMobs(kind){
      localOnly();let removed=0;
      if(kind!=='passive'){removed+=mobs.mobs.length;mobs.reset();drawGloam?.clear?.();artCorpses.length=0;currentMob=null;}
      if(kind!=='hostile'){removed+=wildlife.mobs.length;wildlife.clearActive(8);currentWild=null;}
      wardHud.hidden=true;updateTarget();return removed;
    },
    clearDrops(){
      localOnly();
      if(mode!=='survival'||!drops.items.length)return {piles:0,items:0};
      const result={piles:drops.items.length,items:drops.items.reduce((n,p)=>n+p.count,0)};
      try{survivalStorage.setItem(DROP_KEY,'[]');}catch{throw Error('Could not save the cleared ground items.');}
      drops.clear();dropsDirty=false;return result;
    },
    countInventory(){survivalOnly();return survival.countCarried();},
    clearInventory(){
      survivalOnly();const count=survival.clearCarried();
      if(count===null)throw Error('Could not save the cleared inventory.');
      updateSelectedName();return count;
    },
  };
  gameChat=createGameChat({panel:document.querySelector('#game-chat'),button:chatButton,touchButton:document.querySelector('#touch-chat-button'),
    execute:line=>/^\/npc(?:\s|$)/i.test(line)?runNpcCommand(line):/^\/(?:weather|season)(?:\s|$)/i.test(line)?runWeatherCommand(line):/^\/(?:warptest(?:\s|$)|portal\s+(?:preset|test|back)(?:\s|$))/i.test(line)?runPortalTestCommand(line):/^\/portal(?:\s|$)/i.test(line)?[{kind:'system',text:portalThai()?'ประตูมิติ: ใช้ Portal Frame Stone ทำกรอบช่องกว้าง 3/5/7/9 สูง 3–9 บล็อก วาง Portal Runestone 3 ก้อนเรียงชิดขอบล่างตรงกลาง แล้วย่อคลิกด้านบนของหินตรงกลางขอบล่าง รหัสเดียวกันเชื่อมได้สองบานและเดินกลับบานเดิมได้':'Portal: Build a Portal Frame Stone rectangle with a 3/5/7/9-wide, 3–9-high opening. Place 3 Portal Runestones next to the bottom center, then sneak-use the top of the bottom center frame stone. Each ordered code links only two gates, both ways. In offline Creative, /portal preset warps to a ready-made course.'}]:/^\/anomaly(?:\s|$)/i.test(line)?runAnomalyCommand(line):/^\/guardtest\s*$/i.test(line)?runProjectileGuardTest():/^\/rigpreview\s*$/i.test(line)?(openVehiclePreview(),[]):/^\/rigpreset(?:\s|$)/i.test(line)?runRigPreset(line):/^\/(?:core\s+)?(?:tp|tphere)(?:\s|$)/i.test(line)?runCoreWarpCommand(line):/^\/core(?:\s|$)/i.test(line)?runCoreCommand(line):roomWorld?[{kind:'system',text:'Only /core commands are enabled in Multiplayer.'}]:runGameCommand(line,api),
    sendChat:line=>{
      if(roomWorld)return roomWorld.sendChat(line);
      gameChat.receiveChat({author:'You',text:line});
      titleEcho.heard(line);
    },
    onOpen(){
      if(!started||!playing||isDead()||avatarDialog.open||!ui.inventory.hidden||!ui.pause.hidden||animationMenu.open||gameOptions.isOpen)return false;
      chatRelock=document.pointerLockElement===canvas;
      chatUnlockPending=chatRelock;playing=false;pressed.clear();mouseDragging=false;stopMining();flightTap.reset();
      if(chatRelock)document.exitPointerLock();
      // The overlay is revealed immediately after this callback.
      queueMicrotask(()=>touch?.sync());return true;
    },
    onClose(){
      pressed.clear();mouseDragging=false;
      playing=started&&!isDead();
      if(playing){canvas.focus();if(chatRelock)requestPointer();}
      chatRelock=false;touch?.sync();
    },
  });
}
const WARP_COIN='warp_coin',PERSONAL_HOME_DELAY=600000;
let personalWarpJob=null,warpFlashTimer=0;
const warpDialog=document.createElement('dialog'),warpHud=document.createElement('aside');
warpDialog.id='personal-warp';warpHud.id='warp-travel-hud';warpHud.hidden=true;
document.body.append(warpDialog,warpHud);
const warpCountdown=document.createElement('strong'),warpCancel=document.createElement('button');
warpCancel.type='button';warpCancel.textContent='Cancel jump';warpCancel.onclick=()=>cancelVehicleJump();
warpHud.append(warpCountdown,warpCancel);
const travelScope=()=>activeWorld?.guestWorldKey??worldKey();
function warpPrefs(actor='local'){
  try{return JSON.parse(localStorage.getItem('wildgrid:travel:'+travelScope()+':'+actor)||'{}')??{};}catch{return {};}
}
function saveWarpPrefs(p,actor='local'){
  try{localStorage.setItem('wildgrid:travel:'+travelScope()+':'+actor,JSON.stringify(p));return true;}catch{return false;}
}
function warpSafeFeet(at){
  if(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite)||Math.abs(at[0])>999980||Math.abs(at[2])>999980||at[1]<WORLD_FLOOR||at[1]>WORLD_CEILING)return false;
  const [x,y,z]=at;
  world.ensure(chunkCoord(x),chunkCoord(z));
  const wet=h=>waterAt(x,h,z)||Boolean(BLOCK_BY_ID.get(getBlock(Math.floor(x),Math.floor(h),Math.floor(z))?.type)?.fluid);
  return playerCollides(x,y-.065,z,.06)&&!playerCollides(x,y,z,PLAYER_HEIGHT)&&!wet(y+.1)&&!wet(y+1);
}
function warpSpawn(){
  for(let r=0;r<=14;r++)for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
    if(Math.max(Math.abs(x),Math.abs(z))!==r)continue;
    world.ensure(chunkCoord(x+7),chunkCoord(z));
    const at=[x+7.5,world.roofY(x+7,z)+1.001,z+.5];
    if(warpSafeFeet(at))return at;
  }
  return null;
}
function warpBed(bed){
  if(!Array.isArray(bed)||bed.length!==3||!validRoomCell(...bed))return null;
  world.ensure(chunkCoord(bed[0]),chunkCoord(bed[2]));
  const pair=bedPair(...bed,world.getMeshType(...bed),world.getMeshType)?.partner;
  for(const p of [bed,pair]){if(!p)continue;const at=campNeighbors(p);if(warpSafeFeet(at))return at;}
  return null;
}
function personalDestination(dest,prefs,bed=dayClock.camp){
  if(dest==='spawn')return warpSpawn();
  if(dest==='bed')return warpBed(bed);
  if(dest==='mark'&&warpSafeFeet(prefs.mark))return prefs.mark;
  return null;
}
function finishPersonalArrival(at,until=0){
  if(!Array.isArray(at)||at.length!==3||!at.every(Number.isFinite))return;
  if(until>0)saveWarpPrefs({...warpPrefs(),until});
  putPlatformRider(...at);pressed.clear();resetHandSwing();stopMining();vitals.resetFall();
  updateChunkWindow();updateTarget();savePosition();flashWarp('arrival');
}
function flashWarp(phase){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.body.dataset.warpFlash=phase;
  clearTimeout(warpFlashTimer);
  warpFlashTimer=setTimeout(()=>delete document.body.dataset.warpFlash,phase==='arrival'?850:630);
}
function closeWarpDialog(resume=true){
  if(!warpDialog.open)return;
  warpDialog.close();pressed.clear();if(resume&&!isDead()&&!liveWorldMenu()){playing=true;canvas.focus({preventScroll:true});}
  touch?.sync();
}
warpDialog.addEventListener('cancel',e=>{e.preventDefault();closeWarpDialog();});
function openPersonalWarp(coin){
  if(!started||isDead()||debugFlight||platformDemo?.pilot||personalWarpJob||warpDialog.open||guestStationReply&&roomWorld&&!roomWorld.isHost){
    showToast('Leave the Helm or finish the current action first.');return false;
  }
  const prefs=warpPrefs(),left=Math.max(0,(prefs.until??0)-Date.now());
  const title=document.createElement('h2'),info=document.createElement('p'),row=document.createElement('section');
  title.textContent=coin?'Warp Coin':'Personal Return';
  info.textContent=coin?'Uses one coin on a successful jump. No cooldown.':left?'Ready in '+Math.ceil(left/60000)+' min.':'Return alone to your bed or spawn. Cooldown: 10 minutes.';
  const button=(label,fn,disabled=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;row.append(b);};
  button('Bed checkpoint',()=>armPersonalWarp('bed',coin),!coin&&left>0);
  button('World spawn',()=>armPersonalWarp('spawn',coin),!coin&&left>0);
  if(coin){
    button('Saved coin destination',()=>armPersonalWarp('mark',coin),!prefs.mark);
    button('Set destination here',()=>setWarpMark());
  }
  button('Close',()=>closeWarpDialog());
  worldMap?.hide(false);stopMining();pressed.clear();playing=false;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  warpDialog.replaceChildren(title,info,row);warpDialog.showModal();touch?.sync();return true;
}
function setWarpMark(){
  const at=[player.x,player.y,player.z];
  if(!player.grounded||(platformDemo?.assembled&&rigOnDeck(platformDemo,player))||!warpSafeFeet(at)){showToast('Stand on safe world ground to set a destination.');return;}
  if(roomWorld&&!roomWorld.isHost){
    if(!guestStationSend(['beaconWarp','mark'],{personalMark:at}))showToast('Could not reach the host.');
  }else if(saveWarpPrefs({...warpPrefs(),mark:at}))showToast('Destination saved for every Warp Coin.');
  closeWarpDialog();
}
function armPersonalWarp(dest,coin){
  if(coin&&selectedVisual()!==WARP_COIN)return;
  if(!coin&&(warpPrefs().until??0)>Date.now())return;
  closeWarpDialog(false);personalWarpJob={dest,coin,slot:selectedSlot,ready:performance.now()+625,world:travelScope()};
  flashWarp('charge');playing=true;
}
function tickPersonalWarp(now){
  const job=personalWarpJob;if(!job||now<job.ready)return;
  personalWarpJob=null;
  if(isDead()||!started||travelScope()!==job.world||platformDemo?.pilot||job.coin&&(selectedSlot!==job.slot||selectedVisual()!==WARP_COIN))return;
  if(roomWorld&&!roomWorld.isHost){
    const token=job.coin&&mode==='survival'?stationToken():null;
    if(token&&!survival.beginRoomTransfer(token,'put',job.slot,{id:WARP_COIN,count:1}))return;
    if(!guestStationSend(['beaconWarp','go',job.dest,job.coin,token],{personalGo:true,token})){
      if(token)survival.completeRoomTransfer(token,null);showToast('Could not reach the host.');
    }
    return;
  }
  const prefs=warpPrefs();
  if(!job.coin&&(prefs.until??0)>Date.now())return;
  const at=personalDestination(job.dest,prefs);
  if(!at){showToast('No safe landing at that destination.');return;}
  const until=job.coin?0:Date.now()+PERSONAL_HOME_DELAY;
  if(until&&!saveWarpPrefs({...prefs,until})){showToast('Could not save the return cooldown.');return;}
  if(job.coin&&mode==='survival'&&!spendFromHand(job.slot,WARP_COIN))return;
  finishPersonalArrival(at,until);showToast('Personal warp complete.');
}
function hostPersonalWarp(peer,packet){
  if(!peer.identity)return null;
  const [,op,dest,coin,token]=packet,key=peer.identity,prefs=warpPrefs(key);
  const at=[peer.x,peer.y,peer.z],v=platformDemo;
  if(v?.netPilot?.id===peer.id)return null;
  if(op==='mark'&&packet.length===2){
    if(v?.assembled&&vehicleDeckHeight(v,...at,.3)!==null||!warpSafeFeet(at))return null;
    return saveWarpPrefs({...prefs,mark:at},key)?{marked:true}:null;
  }
  if(op==='bed'&&packet.length===3&&Array.isArray(dest)&&dest.length===3&&validRoomCell(...dest)){
    if(Math.hypot(peer.x-dest[0]-.5,peer.y-dest[1]-.5,peer.z-dest[2]-.5)>7||!warpBed(dest))return null;
    return saveWarpPrefs({...prefs,bed:dest},key)?{bedded:true}:null;
  }
  if(op!=='go'||packet.length!==5||!['spawn','bed','mark'].includes(dest)||typeof coin!=='boolean'||(!coin&&dest==='mark')||
     (coin&&mode==='survival'&&!(typeof token==='string'&&/^[a-f0-9]{32}$/.test(token)))||((!coin||mode==='creative')&&token!==null))return null;
  const records=token&&getStationReceipts();
  if(records?.has(token)){const prev=records.get(token);return prev.pending?{unconfirmed:true}:prev;}
  if(!coin&&(prefs.until??0)>Date.now())return {until:prefs.until};
  const landing=personalDestination(dest,prefs,prefs.bed??false);
  if(!landing)return null;
  const until=coin?0:Date.now()+PERSONAL_HOME_DELAY,result={warpAt:landing,warpTime:Date.now(),until,...(token?{spent:1}:{})};
  if(token){
    records.set(token,result);while(records.size>2048)records.delete(records.keys().next().value);
    try{localStorage.setItem(stationReceiptKey(),JSON.stringify([...records]));}catch{records.delete(token);return null;}
  }else if(until&&!saveWarpPrefs({...prefs,until},key))return null;
  roomWorld.relocateVehicleRiders(new Map([[peer.id,landing]]));
  return result;
}
let pendingVehicleJump=null,observedVehicleJump=null,vehicleArrivalFx=null;
const JUMP_CHARGE_MS=10000,VEHICLE_ARRIVAL_DROP=3;
const WARP_DEPARTURE_MS=3400,WARP_REVEAL_MS=2400;
const WARP_BOARD_MS=5000,WARP_BOARD_GAP=600,WARP_MAX_SEPARATION=10;
const localWarpMember=()=>roomWorld?.member??'local';
function warpPeople(now){
  return [[localWarpMember(),player],...[...(roomWorld?.avatars??[])].filter(([,a])=>now-a.at<WARP_BOARD_GAP)];
}
function distanceFromRig(v,a){
  const p=vehicleLocal(v,a.x,a.y,a.z),e=v.extent;
  return Math.hypot(...p.map((n,i)=>Math.max(e[i]-n,0,n-e[i+3])));
}
function warpDeckContact(v,a){
  if(!v?.assembled||!a.grounded||distanceFromRig(v,a)>.45)return false;
  const floor=vehicleDeckHeight(v,a.x,a.y,a.z,.12);
  if(floor===null||a.y<floor-.055||a.y>floor+.10)return false;
  // The floor must be the ship's, not terrain underneath its bounding box.
  return !terrainPlayerCollides(a.x,a.y-.065,a.z,.065);
}
function trackWarpCrew(job,now,force=false){
  const v=job.rig;if(job.bring||!v?.assembled)return;
  if(!force&&now<(job.sampleAt??0))return;
  job.sampleAt=now+85;
  const people=new Map(warpPeople(now)),board=job.board??=new Map();
  for(const id of board.keys())if(!people.has(id))board.delete(id);
  for(const [id,a] of people){
    if(!warpDeckContact(v,a)){board.delete(id);continue;}
    const old=board.get(id);
    board.set(id,{since:old&&now-old.at<WARP_BOARD_GAP?old.since:now,at:now});
  }
  if(job.crew){
    let dirty=false;
    for(const id of job.crew){
      const a=people.get(id);
      if(!a||distanceFromRig(v,a)>WARP_MAX_SEPARATION){job.crew.delete(id);dirty=true;}
    }
    if(dirty)roomWorld?.publishWarpCue(['crew',...[...job.crew]]);
  }
}
function readyWarpCrew(job,now){
  return new Set([...(job.board??[])].filter(([,b])=>now-b.since>=WARP_BOARD_MS&&now-b.at<200).map(([id])=>id));
}
function warmJumpChunks(v,x,z){
  const r=Math.min(6,Math.ceil((v.turnRadius??1)/CHUNK_SIZE)+1),a=chunkCoord(x),b=chunkCoord(z),rows=[];
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)rows.push([a+i,b+j]);
  return rows.sort((u,w)=>Math.hypot(u[0]-a,u[1]-b)-Math.hypot(w[0]-a,w[1]-b));
}
function beginVehicleJump(actor,home,target=null){
  const v=platformDemo,remote=roomWorld?.isHost&&actor!==roomWorld.member;
  if(!v?.assembled||v.dockAlign||pendingVehicleJump||isDead()&&!remote)return false;
  if(remote?v.netPilot?.id!==actor:!v.pilot||!rigOnDeck(v,player))return false;
  if(roomWorld&&(!roomWorld.isHost||!roomWorld.warpSupported())){showToast('Refresh all players before starting a jump.');return false;}
  const pad=home?getVehicleHome():null;
  const dest=home?(pad&&[pad[0],pad[1]+1,pad[2]]):[target[0],target[2],target[1]];
  if(!dest){showToast('Link a Vehicle Home Pad first.');return false;}
  pendingVehicleJump={rig:v,actor,home,target,dest,radius:Math.max(1,v.turnRadius??1),until:performance.now()+JUMP_CHARGE_MS,warm:warmJumpChunks(v,dest[0],dest[2]),keep:new Set()};
  if(roomWorld)roomWorld.publishWarpCue(['charge',JUMP_CHARGE_MS,...dest,pendingVehicleJump.radius]);
  paintVehicleCountdown(performance.now());return true;
}
function observeVehicleWarp(row){
  if(!Array.isArray(row))return;
  if(row[0]==='cancel'){observedVehicleJump=null;paintVehicleCountdown(performance.now());return;}
  if(row[0]==='crew'&&observedVehicleJump&&row.length<=17&&row.slice(1).every(id=>typeof id==='string')){
    observedVehicleJump.crew=new Set(row.slice(1));return;
  }
  if((row[0]==='gate'||row[0]==='departure')&&observedVehicleJump&&row.length>=8&&row.length<=20){
    const [x,y,z,yaw,pitch,roll,divePitch]=row.slice(1,8),crew=row.slice(8);
    if(![x,y,z,yaw,pitch,roll,divePitch].every(Number.isFinite)||Math.abs(x)>1e6||Math.abs(z)>1e6||
       y<1||y>WORLD_CEILING+1||[yaw,pitch,roll,divePitch].some(a=>Math.abs(a)>7)||crew.some(id=>typeof id!=='string'))return;
    observedVehicleJump.preview={...observedVehicleJump.rig,x,y,z,yaw,pitch,roll,divePitch};
    if(row[0]==='departure'){observedVehicleJump.sweepAt=performance.now();observedVehicleJump.holding=false;observedVehicleJump.crew=new Set(crew);}
    return;
  }
  if(row[0]==='arrivalCrew'&&observedVehicleJump&&row.length<=17&&row.slice(1).every(id=>typeof id==='string')){
    observedVehicleJump.crew=new Set(row.slice(1));return;
  }
  if(row[0]==='hold'&&observedVehicleJump){
    observedVehicleJump.holding=true;observedVehicleJump.holdUntil=performance.now()+8500;return;
  }
  if(row[0]==='charge'&&row.length===6&&row.slice(1).every(Number.isFinite)&&row[1]>=1&&row[1]<=JUMP_CHARGE_MS&&
     Math.abs(row[2])<=999980&&Math.abs(row[4])<=999980&&row[5]>0&&row[5]<200&&platformDemo?.assembled){
    observedVehicleJump={rig:platformDemo,dest:row.slice(2,5),radius:row[5],until:performance.now()+row[1],warm:warmJumpChunks(platformDemo,row[2],row[4]),keep:new Set()};
  }
}
function cancelVehicleJump(actor=roomWorld?.member){
  if(roomWorld&&!roomWorld.isHost){
    if(!observedVehicleJump||!platformDemo?.pilot)return false;
    return roomWorld.vehicleAction(['cancelHome',...platformDemo.pilot,platformDemo.roomRevision]);
  }
  if(!pendingVehicleJump||actor!==pendingVehicleJump.actor&&actor!==roomWorld?.member)return false;
  pendingVehicleJump=null;roomWorld?.publishWarpCue(['cancel']);paintVehicleCountdown(performance.now());
  showToast('Vehicle jump cancelled.');return true;
}
function inVehicleArrivalZone(job,actor,margin=0){
  if(!job?.dest)return false;
  const [x,y,z]=job.dest,h=Math.max(1,job.rig?.extent?.[4]??5);
  return Math.hypot(actor.x-x-.5,actor.z-z-.5)<=job.radius+margin&&
    actor.y+2>y-1-margin&&actor.y<y+h+VEHICLE_ARRIVAL_DROP+margin;
}
function paintVehicleCountdown(now){
  const job=pendingVehicleJump??observedVehicleJump;
  const show=!!job&&started&&(job.holding||job.until+2000>now||job.sweepAt+WARP_DEPARTURE_MS>now);
  warpHud.hidden=!show;if(!show)return;
  const clearArea=inVehicleArrivalZone(job,player,3)&&!(job.rig?.assembled&&rigOnDeck(job.rig,player));
  const left=Math.max(0,Math.ceil((job.until-now)/1000));
  warpHud.classList.toggle('arrival-warning',clearArea);
  const label=clearArea?(job.holding?'Move clear: vehicle waiting to land':'Incoming vehicle · move clear ('+left+' s)'):
    job.holding?'Jump paused: landing zone occupied':job.sweepAt?'Entering hyperspace…':'Hyperspace in '+left+' s';
  if(warpCountdown.textContent!==label)warpCountdown.textContent=label;
  warpCancel.hidden=!pendingVehicleJump&&!platformDemo?.pilot&&!roomWorld?.isHost;
}
function markVehicleArrival(v,crew=observedVehicleJump?.crew,paired=!!observedVehicleJump?.sweepAt){
  if(!v?.assembled)return;
  observedVehicleJump=null;
  vehicleArrivalFx={rig:v,crew:crew??new Set(),paired,until:performance.now()+WARP_REVEAL_MS};
  if(paired)return;
  if(v.pilot||rigOnDeck(v,player))flashWarp('arrival');
  else if(Math.hypot(v.x-player.x,v.y-player.y,v.z-player.z)<(v.turnRadius??0)+28)flashWarp('arrival');
}
function warpHomeBlueprint(v){
  const {next,salvage,restore}=repairPlan(v.blocks,v.repair);
  const rebuilt={...v,blocks:next,leaks:[],repair:new Map()};
  Object.defineProperties(rebuilt,{bag:Object.getOwnPropertyDescriptor(v,'bag'),forge:Object.getOwnPropertyDescriptor(v,'forge')});
  for(const [a,b,c,id] of restore)insertVehicleCell(rebuilt,a,b,c,id,rigCellArt(id,v.marine),false);
  refreshVehicle(rebuilt);
  return {rebuilt,salvage,restore};
}
const warpPose=(v)=>[v.x,v.y,v.z,Math.atan2(Math.sin(v.yaw??0),Math.cos(v.yaw??0)),v.pitch??0,v.roll??0,v.divePitch??0];
function trialVehicleJump(job,crew,now,fixedRest=null){
  const v=job.rig, [x,y,z]=job.dest;
  let yaw=job.preview?.yaw??cardinalYaw(v.yaw);
  if(job.home){
    world.ensure(chunkCoord(x),chunkCoord(z));
    const pad=rigRead(x,y-1,z);if(!isVehicleHome(pad))return null;
    yaw=vehicleHomeYaw(v,pad);if(job.preview&&job.preview.yaw!==yaw)return null;
  }
  const shape=job.home&&v.repair?.size?warpHomeBlueprint(v).rebuilt:v;
  const people=warpPeople(now);
  const riders=people.filter(([id])=>crew.has(id)).map(([,actor])=>({actor,height:actor.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT}));
  const others=people.filter(([id])=>!crew.has(id)).map(([,a])=>a);
  return prepareVehicleWarp(shape,x,z,y,riders,true,others,true,fixedRest,yaw);
}
function setWarpPreview(job,plan){
  job.preview={...job.rig};
  // Keep the original shape during transit. Blueprint recovery happens on landing.
  const keys=['x','y','z','yaw','pitch','roll','divePitch'];
  const pose=warpPose(plan.pose);keys.forEach((k,i)=>job.preview[k]=pose[i]);
  job.restY=plan.restY;
  return pose;
}
function stepVehicleJump(now){
  const warm=pendingVehicleJump??observedVehicleJump;
  if(warm?.warm.length&&started&&!worldLoad&&now>=(warm.nextWarm??0)){
    const [x,z]=warm.warm.shift();world.ensure(x,z);warm.keep.add(x+','+z);
    warm.nextWarm=now+90;
  }
  if(observedVehicleJump&&now>Math.max(observedVehicleJump.holdUntil??0,observedVehicleJump.until,(observedVehicleJump.sweepAt??0)+WARP_DEPARTURE_MS)+4000)observedVehicleJump=null;
  const job=pendingVehicleJump;
  if(job){
    trackWarpCrew(job,now);
    const v=platformDemo,remote=roomWorld?.isHost&&job.actor!==roomWorld.member;
    const invalid=job.bring?roomWorld||isDead()||job.world!==worldKey()||job.rig!==v||v&&(v.pilot||rigOnDeck(v,player)):
      job.rig!==v||(remote?v.netPilot?.id!==job.actor:!v?.pilot||isDead()||!rigOnDeck(v,player));
    if(!started||invalid){
      cancelVehicleJump(job.actor);
    }else{
      const ready=readyWarpCrew(job,now);
      if(v?.assembled&&!job.preview&&!job.triedGate&&now>=job.until-4000){
        job.triedGate=true;
        const plan=trialVehicleJump(job,ready,now);
        if(plan){const pose=setWarpPreview(job,plan);roomWorld?.publishWarpCue(['gate',...pose]);}
      }
      if(now<job.until){paintVehicleCountdown(now);return;}
      trackWarpCrew(job,now,true);
      const boarding=readyWarpCrew(job,now);
      const crew=new Set([...(job.crew??boarding)].filter(id=>boarding.has(id)));
      if(!job.bring&&!crew.has(job.actor??localWarpMember())){
        cancelVehicleJump(job.actor);showToast('Jump cancelled: stand on the deck for 5 seconds.');return;
      }
      const occupied=warpPeople(now).some(([id,a])=>!crew.has(id)&&inVehicleArrivalZone(job,a));
      if(occupied){
        if(job.sweepAt){
          cancelVehicleJump(job.actor);showToast('Jump cancelled: someone entered the landing zone.');return;
        }
        if(!job.holding){job.holding=true;job.holdUntil=now+8000;roomWorld?.publishWarpCue(['hold']);}
        if(now>=job.holdUntil){cancelVehicleJump(job.actor);showToast('Jump cancelled: landing zone occupied.');}
        paintVehicleCountdown(now);return;
      }
      if(!job.sweepAt&&v?.assembled){
        const plan=trialVehicleJump(job,crew,now,job.restY??null);
        if(!plan){cancelVehicleJump(job.actor);showToast('Jump cancelled: no safe landing for the vehicle and crew.');return;}
        const pose=setWarpPreview(job,plan);
        job.crew=crew;job.sweepAt=now;job.holding=false;job.hullVersion=v.collisionIndex;
        roomWorld?.publishWarpCue(['departure',...pose,...crew]);
      }
      if(job.sweepAt&&now<job.sweepAt+WARP_DEPARTURE_MS){paintVehicleCountdown(now);return;}
      if(job.home&&(!getVehicleHome()?.every((n,i)=>n===job.dest[i]-Number(i===1))||
        (job.preview&&vehicleHomeYaw(v,rigRead(job.dest[0],job.dest[1]-1,job.dest[2]))!==job.preview.yaw))){
        cancelVehicleJump(job.actor);showToast('Jump cancelled: the Home Pad changed.');return;
      }
      if(job.sweepAt&&job.hullVersion!==v.collisionIndex){
        cancelVehicleJump(job.actor);showToast('Jump cancelled: the hull changed during transit.');return;
      }
      pendingVehicleJump=null;
      if(job.bring){
        try{
          if(v){
            const plan=prepareVehicleWarp(v,...job.target,[],false,[player],true,job.restY??null,job.preview?.yaw);
            if(!plan)throw Error('No room for the whole vehicle here.');
            moveEmptyRig(v,plan);queueSave(false);
          }else activateRig(job.source,job.target);
          markVehicleArrival(platformDemo,crew,!!job.sweepAt);updateTarget();showToast(job.name+' brought nearby');
        }catch(e){showToast(e.message);}
      }else if(job.home&&roomWorld){
        const msg=roomVehicleHome(job.actor,crew,job.restY??null);showToast(msg);
        if(/^(Vehicle returned home|Blueprint restored:)/.test(msg))markVehicleArrival(platformDemo,crew,!!job.sweepAt);else roomWorld.publishWarpCue(['cancel']);
      }else if(job.home){
        if(warpVehicleHomeNow(job.restY??null))markVehicleArrival(platformDemo,crew,!!job.sweepAt);
      }else if(warpPilotedVehicle(...job.target,'Vehicle warped',true,job.restY??null,job.preview?.yaw))markVehicleArrival(platformDemo,crew,!!job.sweepAt);
    }
  }
  paintVehicleCountdown(now);
}
function warpVehicleHome(){
  if(pendingVehicleJump||observedVehicleJump)return cancelVehicleJump();
  if(roomWorld&&!roomWorld.isHost){
    if(!onlineVehicleHomeReady())return false;
    if(!roomWorld.vehicleAction(['home',...platformDemo.pilot,platformDemo.roomRevision])){showToast('Cannot reach the host.');return false;}
    showToast('Vehicle Home request sent.');return true;
  }
  return beginVehicleJump(roomWorld?.member,true);
}
function canMapTeleport(){
  return started&&!roomWorld&&!isDead()&&!!worldMap?.isOpen&&(mode==='creative'||Boolean(debugFlight));
}
function mapTeleport(bx,bz){
  if(!canMapTeleport()||![bx,bz].every(v=>Number.isInteger(v)&&Math.abs(v)<=999980))return false;
  if(platformDemo?.assembled&&platformDemo.pilot){
    world.ensure(chunkCoord(bx),chunkCoord(bz));
    // Surface warp uses the selected column even in the cave map.
    const top=world.getTop(bx,bz,id=>!!id&&(solidBlock({type:id})||id==='water'));
    if(pendingVehicleJump)return cancelVehicleJump();
    return beginVehicleJump(undefined,false,[bx,bz,Math.max(1,top+1)]);
  }
  const dry=id=>!!id&&!BLOCK_BY_ID.get(id)?.fluid&&!BLOCK_BY_ID.get(id)?.plant&&!BLOCK_BY_ID.get(id)?.partial;
  let landing=null;
  const offsets=[];for(let dx=-4;dx<=4;dx++)for(let dz=-4;dz<=4;dz++)if(dx*dx+dz*dz<=16)offsets.push([dx,dz]);
  offsets.sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2);
  for(const [dx,dz] of offsets){
    const x=bx+dx+.5,z=bz+dz+.5;
    world.ensure(chunkCoord(x),chunkCoord(z));
    const top=world.getTop(Math.floor(x),Math.floor(z),dry),y=top+1.001;
    if(top<1||playerCollides(x,y,z,PLAYER_HEIGHT)||waterAt(x,y+.1,z)||waterAt(x,y+1,z))continue;
    landing={x,y,z};break;
  }
  let seaWarp=false;
  if(!landing&&mode==='creative'&&(profile.generation==='continents-v1'||profile.skyRuins)){
    const surface=vistaSurface(bx,bz,profile),x=bx+.5,z=bz+.5;
    const y=surface.y+1.3;
    if(surface.wet&&!playerCollides(x,y,z,PLAYER_HEIGHT)){landing={x,y,z};seaWarp=true;}
  }
  if(!landing){showToast('No safe landing near that pin');return false;}
  resetPlayerImpulse(player);
  Object.assign(player,landing,{velocityX:0,velocityY:0,velocityZ:0,moving:false,gliding:false,sneaking:false,
    sprinting:false,grounded:!debugFlight&&!seaWarp,airPose:'idle',jumpOrigin:null,glideTilt:0,verticalTick:.05,eyeHeight:EYE_HEIGHT});
  playerStepRamp=null;creativeFlying=seaWarp&&!debugFlight;flightTap.reset();resetHandSwing();stopMining();
  movementPose.reset();cpmLocomotion.reset();gaitWeight=gaitFrom=gaitTarget=0;
  if(!debugFlight)vitals.resetFall();
  updateChunkWindow();updateTarget();
  showToast('Warped to '+Math.floor(landing.x)+' / '+Math.floor(landing.z));
  return true;
}
function pilotedVehicleForWarp(){
  const v=platformDemo;
  return started&&!roomWorld&&!inRoomSave()&&!debugFlight&&!isDead()&&v?.assembled&&v.pilot&&rigOnDeck(v,player)?v:null;
}
function vehicleHomeKey(){return WORLD_SAVE_FIELDS[mode+'VehicleHome'];}
function getVehicleHome(){
  try{const p=JSON.parse(survivalStorage.getItem(vehicleHomeKey()));return validVehicleHome(p)?p:null;}
  catch{return null;}
}
const recoveryKey=()=>WORLD_SAVE_FIELDS[mode+'VehicleRecovery'];
function readVehicleRecovery(){
  const raw=survivalStorage.getItem(recoveryKey());
  if(raw===null)return [];
  const rows=JSON.parse(raw);
  if(!validRecovery(rows,isKnownItem))throw Error('Invalid Vehicle Home recovery data.');
  return rows;
}
function writeVehicleRecovery(rows){survivalStorage.setItem(recoveryKey(),JSON.stringify(rows));}
const repairRefund=id=>({id:inventoryBlock(id),count:1});
const recoverablePart=id=>doorPart(id)?.half!=='top'&&!bedPart(id)?.head;

const toolRepairDialog=document.createElement('dialog');
toolRepairDialog.className='vehicle-recovery tool-repair-dialog';
toolRepairDialog.setAttribute('aria-labelledby','tool-repair-title');
document.body.append(toolRepairDialog);
let repairStation=null;
function repairStationValid(q){
  if(!q||!started||mode!=='survival'||q.world!==activeWorld||isDead()||q.v&&q.v!==platformDemo)return false;
  const read=q.v?(...p)=>vehicleCellType(q.v,...p):world.getMeshType;
  const id=read(...q.pos),pair=isRepairBench(id)&&repairBenchPair(...q.pos,id,read);
  if(!pair?.partner)return false;
  const pos=q.v?vehicleOrigin(q.v,q.pos[0]+.5,q.pos[1]+.5,q.pos[2]+.5):q.pos.map(n=>n+.5);
  return Math.hypot(pos[0]-player.x,pos[1]-player.y-1,pos[2]-player.z)<=7.2;
}
function closeToolRepair(){
  if(!toolRepairDialog.open)return;
  const relock=repairStation?.relock;
  repairStation=null;toolRepairDialog.close();pressed.clear();touch?.sync();
  if(started&&!isDead()&&!liveWorldMenu()){
    playing=true;canvas.focus({preventScroll:true});
    if(relock&&document.pointerLockElement!==canvas)requestPointer();
  }
}
toolRepairDialog.addEventListener('cancel',e=>{e.preventDefault();closeToolRepair();});
function paintToolRepair(status=''){
  const th=portalThai(),title=document.createElement('h2'),hint=document.createElement('p'),list=document.createElement('div');
  title.id='tool-repair-title';title.textContent=th?'โต๊ะซ่อม':'Repair Bench';
  hint.textContent=status||(th?'เลือกของที่สึก ใช้วัสดุตรงชนิด 1 ชิ้นเพื่อซ่อมเต็ม':'Select worn gear. One matching material restores it to full condition.');
  hint.setAttribute('role','status');
  list.className='vehicle-recovery-list';
  const rows=survival.repairs();
  if(!rows.length)list.textContent=th?'ไม่มีของที่ต้องซ่อม':'Nothing needs repair.';
  for(const row of rows){
    const button=document.createElement('button'),pct=Math.floor((row.max-row.wear)*100/row.max);
    const label=row.material==='plank'?(th?'ไม้กระดาน (ชนิดใดก็ได้)':'Any plank'):describeItem(row.material);
    button.type='button';button.disabled=!row.ready;
    const text=document.createElement('span');text.textContent=describeItem(row.id)+' · '+pct+'% → 100% · '+label+' ×1';
    if(!row.ready)text.textContent+=th?' (วัสดุไม่พอ)':' (missing)';
    button.append(makeUiIcon(row.id),text);
    button.addEventListener('click',()=>{
      if(!repairStationValid(repairStation)){closeToolRepair();return;}
      if(!survival.repairEquipment(row)){paintToolRepair(th?'ซ่อมไม่สำเร็จ':'Repair could not be saved.');return;}
      foley.play('place','iron',.65);updateSelectedName();paintToolRepair(th?'ซ่อมเต็มแล้ว':'Repaired to full condition.');
    });
    list.append(button);
  }
  const done=document.createElement('button');done.type='button';done.textContent=th?'ปิด':'Close';done.onclick=closeToolRepair;
  toolRepairDialog.replaceChildren(title,hint,list,done);
}
function openToolRepair(pos,v=null){
  const next={pos,v,world:activeWorld,relock:pointerLocked};
  if(!repairStationValid(next)){showToast(portalThai()?'ต้องใช้โต๊ะซ่อมที่ต่อครบ 2 บล็อก':'Use a complete two-block Repair Bench.');return false;}
  repairStation=next;stopMining();cancelThrow();cancelWeaponUse();pressed.clear();playing=false;
  paintToolRepair();toolRepairDialog.showModal();if(document.pointerLockElement===canvas)document.exitPointerLock();
  touch?.sync();return true;
}

const signDialog=document.createElement('dialog');
signDialog.className='vehicle-recovery sign-editor-dialog';signDialog.setAttribute('aria-label','Edit sign');document.body.append(signDialog);
let signEdit=null;
function closeSignEditor(){
 if(!signDialog.open)return;const relock=signEdit?.relock;signEdit=null;signDialog.close();pressed.clear();touch?.sync();
 if(started&&!isDead()&&!liveWorldMenu()){playing=true;canvas.focus({preventScroll:true});if(relock)requestPointer();}
}
signDialog.addEventListener('cancel',e=>{e.preventDefault();closeSignEditor();});
function validSignEditor(q){
 return !!q&&started&&!roomWorld&&!isDead()&&q.world===activeWorld&&world.getMeshType(...q.pos)===q.id&&Math.hypot(q.pos[0]+.5-player.x,q.pos[1]+.5-player.y-1,q.pos[2]+.5-player.z)<=7.2;
}
function openSignEditor(pos){
 if(roomWorld){showToast('Signs currently support local worlds only');return false;}
 const next={pos,id:world.getMeshType(...pos),world:activeWorld,relock:pointerLocked};
 if(!isSign(next.id)||!validSignEditor(next))return false;
 signEdit=next;stopMining();cancelThrow();cancelWeaponUse();pressed.clear();playing=false;
 const title=document.createElement('h2');title.textContent='Edit sign';
 const board=document.createElement('div');board.className='sign-editor-board';
 const lines=signText.get(...pos),inputs=lines.map((line,i)=>{const input=document.createElement('input');input.type='text';input.maxLength=52;input.value=line;input.placeholder='Line '+(i+1);input.setAttribute('aria-label',input.placeholder);board.append(input);return input;});
 const status=document.createElement('p');status.textContent='4 lines, up to 26 characters per line.';status.setAttribute('role','status');
 const actions=document.createElement('div');actions.className='sign-editor-actions';
 const save=document.createElement('button'),cancel=document.createElement('button');save.type=cancel.type='button';save.textContent='Save';cancel.textContent='Cancel';cancel.onclick=closeSignEditor;
 save.onclick=()=>{if(!validSignEditor(signEdit)){closeSignEditor();return;}const old=signText.get(...pos);if(!signText.set(...pos,cleanSignLines(inputs.map(i=>i.value)))){status.textContent='Sign limit reached.';return;}if(!saveWorld(false)){signText.set(...pos,old);status.textContent='Could not save sign.';return;}closeSignEditor();};
 actions.append(save,cancel);signDialog.replaceChildren(title,board,status,actions);signDialog.showModal();if(document.pointerLockElement===canvas)document.exitPointerLock();touch?.sync();inputs[0].focus();return true;
}
const cutterDialog=document.createElement('dialog');
cutterDialog.className='vehicle-recovery stonecutter-dialog';
cutterDialog.setAttribute('aria-labelledby','stonecutter-title');
document.body.append(cutterDialog);
let cutterStation=null,cutterInput=null;
function cutterStationValid(q){
  return !!q&&started&&mode==='survival'&&q.world===activeWorld&&!isDead()&&
    world.getMeshType(...q.pos)===STONECUTTER&&Math.hypot(q.pos[0]+.5-player.x,q.pos[1]+.5-player.y-1,q.pos[2]+.5-player.z)<=7.2;
}
function closeStonecutter(){
  if(!cutterDialog.open)return;
  const relock=cutterStation?.relock;cutterStation=null;cutterInput=null;cutterDialog.close();pressed.clear();touch?.sync();
  if(started&&!isDead()&&!liveWorldMenu()){playing=true;canvas.focus({preventScroll:true});if(relock)requestPointer();}
}
cutterDialog.addEventListener('cancel',e=>{e.preventDefault();closeStonecutter();});
function paintStonecutter(status=''){
  const th=portalThai(),el=(tag,cls,text)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const title=el('h2','','Stonecutter');title.id='stonecutter-title';
  const note=el('p','cutter-hint',status||(th?'เลือกวัสดุ แล้วคลิกผลผลิต (Shift + คลิก ตัดเท่าที่ทำได้)':'Choose a material, then an output. Shift + click cuts as many as fit.'));
  note.setAttribute('role','status');
  const stock=survival.cutterStock(),inputs=el('div','cutter-options'),outputs=el('div','cutter-options');
  if(!stock.some(s=>s.id===cutterInput))cutterInput=stock[0]?.id??null;
  function tile(id,count,handler,pressed=false){
    const b=el('button','cutter-choice');b.type='button';b.title=describeItem(id);b.append(makeUiIcon(id),el('span','',describeItem(id)),el('strong','','×'+count));
    if(pressed)b.setAttribute('aria-pressed','true');b.onclick=handler;return b;
  }
  for(const s of stock)inputs.append(tile(s.id,s.count,()=>{cutterInput=s.id;paintStonecutter();},s.id===cutterInput));
  if(!stock.length)inputs.append(el('p','','No cuttable material in your unlocked inventory.'));
  for(const r of cutterRecipes(cutterInput)){
    const b=tile(r.output,r.count,event=>{
      if(!cutterStationValid(cutterStation)){closeStonecutter();return;}
      const n=survival.cutMaterial(r.input,r.output,event.shiftKey);
      if(n){foley.play('place','stone',.6);updateSelectedName();}
      paintStonecutter(n?'+'+n+' '+describeItem(r.output):'Not enough room or materials.');
    });b.dataset.cutterOutput=r.output;outputs.append(b);
  }
  const body=el('div','cutter-body'),a=el('section'),b=el('section');
  a.append(el('h3','','Materials'),inputs);b.append(el('h3','','Cut output'),outputs);body.append(a,b);
  const done=el('button','','Close');done.type='button';done.onclick=closeStonecutter;
  cutterDialog.replaceChildren(title,note,body,done);
}
function openStonecutter(pos){
  const next={pos,world:activeWorld,relock:pointerLocked};
  if(!cutterStationValid(next))return false;
  cutterStation=next;cutterInput=null;stopMining();cancelThrow();cancelWeaponUse();pressed.clear();playing=false;
  paintStonecutter();cutterDialog.showModal();if(document.pointerLockElement===canvas)document.exitPointerLock();touch?.sync();return true;
}
const repairDialog=document.createElement('dialog');
repairDialog.className='vehicle-recovery';
document.body.append(repairDialog);
function closeVehicleRecovery(){
  const relock=repairDialog.dataset.relock==='1';
  repairDialog.close();pressed.clear();touch?.sync();
  if(started&&!isDead()&&!liveWorldMenu()){
    playing=true;canvas.focus({preventScroll:true});
    if(relock&&document.pointerLockElement!==canvas)requestPointer();
  }
}
repairDialog.addEventListener('cancel',e=>{e.preventDefault();closeVehicleRecovery();});
function paintVehicleRecovery(){
  const rows=readVehicleRecovery(),title=document.createElement('h2'),list=document.createElement('div');
  title.textContent='Vehicle Home · Recovery';
  list.className='vehicle-recovery-list';
  if(!rows.length)list.textContent='No recovered blocks.';
  rows.forEach((item,index)=>{
    const button=document.createElement('button');
    button.type='button';button.textContent=describeItem(item.id)+' × '+item.count;
    button.addEventListener('click',()=>{
      const current=readVehicleRecovery();
      if(JSON.stringify(current[index])!==JSON.stringify(item)){paintVehicleRecovery();return;}
      const next=current.slice();next.splice(index,1);
      try{writeVehicleRecovery(next);}catch{showToast('Could not update the recovery storage.');return;}
      if(!survival.addExact(item.id,item.count)){
        try{writeVehicleRecovery(current);}catch{}
        showToast('Not enough inventory space for this stack.');
      }
      paintVehicleRecovery();
    });
    list.append(button);
  });
  const done=document.createElement('button');done.type='button';done.textContent='Close';done.onclick=closeVehicleRecovery;
  repairDialog.replaceChildren(title,list,done);
}
function bindVehicleHome(target){
  if(roomWorld&&!roomWorld.isHost||inRoomSave()){showToast('Ask the host to link or open the Vehicle Home Pad.');return;}
  const p=[target.x,target.y,target.z];
  if(!validVehicleHome(p)||solidBlock(getBlock(p[0],p[1]+1,p[2]))){
    showToast('Leave the top of the Vehicle Home Pad clear.');return;
  }
  try{
    if(getVehicleHome()?.every((n,i)=>n===p[i])){
      paintVehicleRecovery();repairDialog.dataset.relock=String(Number(document.pointerLockElement===canvas));
      pressed.clear();stopMining();repairDialog.showModal();if(document.pointerLockElement===canvas)document.exitPointerLock();touch?.sync();return;
    }
    survivalStorage.setItem(vehicleHomeKey(),JSON.stringify(p));showToast('Vehicle Home set. Use it again to withdraw recovered blocks.');
  }catch{showToast('Could not open or save Vehicle Home.');}
}
function onlineVehicleHomeReady(){
  const v=platformDemo;
  return Boolean(started&&!debugFlight&&!isDead()&&v?.roomRevision&&v.pilot&&rigOnDeck(v,player));
}
function syncRoomHull(v,transition,landings=new Map(),rows=null){
  const previous=v.roomRevision,rev=++roomRigVersion;
  v.roomRevision=rev;v.stationPoses=[];
  v.roomDelta=rows?{from:previous,to:rev,rows}:null;
  // The repair ledger stays with the host's save, not in every network header.
  const {repair,rider,...layout}=packRig(v);
  v.roomLayout={...layout,rev,transition};
  roomRigArrival={rev,landings};
}
function roomVehicleHome(actor,crew,fixedRest){
  const v=platformDemo,room=roomWorld;
  if(!room?.isHost||!v?.roomRevision||!room.repairSupported())return 'Refresh all players before using Vehicle Home online.';
  const localPilot=actor===room.member,now=performance.now();
  const members=new Set(room.members().map(p=>p.id));
  if(localPilot?!onlineVehicleHomeReady():v.netPilot?.id!==actor||now-v.netPilot.at>550||!members.has(actor))return 'Use the Helm before returning home.';
  const pad=getVehicleHome();
  if(!pad)return 'The host must link a Vehicle Home Pad first.';
  const [x,y,z]=pad;world.ensure(chunkCoord(x),chunkCoord(z));
  if(!isVehicleHome(getBlock(x,y,z)?.type))return 'The linked Vehicle Home Pad is missing.';
  const {rebuilt,salvage,restore}=warpHomeBlueprint(v);
  if(salvage.some(b=>stationLoot(b.id,cargoKey(b.x,b.y,b.z)).length))return 'Empty temporary chests and furnaces before restoring the blueprint.';
  const peers=[...room.avatars].filter(([id,p])=>members.has(id)&&now-p.at<1100);
  const occupied=peers.filter(([id])=>crew.has(id));
  if(!localPilot&&!occupied.some(([id])=>id===actor))return 'Move onto the deck and try again.';
  const byActor=new Map(occupied.map(([id,p])=>[p,id]));
  const riders=[...(crew.has(room.member)?[player]:[]),...occupied.map(([,p])=>p)];
  const other=[...peers.filter(([,p])=>!byActor.has(p)).map(([,p])=>p),...(riders.includes(player)?[]:[player])];
  const plan=prepareVehicleWarp(rebuilt,x,z,y+1,riders.map(actor=>({actor,height:actor.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT})),true,other,true,fixedRest,vehicleHomeYaw(v,rigRead(...pad)));
  if(!plan)return 'No safe room to return the whole vehicle and crew.';
  let old=null;
  try{
    if(salvage.length){
      old=readVehicleRecovery();
      const returns=mergeRecovery(old,salvage.filter(b=>recoverablePart(b.id)).map(b=>repairRefund(b.id)).filter(s=>isKnownItem(s.id)));
      if(!returns)return 'Vehicle Home recovery is full. Withdraw some blocks first.';
      writeVehicleRecovery(returns);
    }
  }catch{return 'Could not save recovery. The damaged vehicle was kept.';}
  Object.assign(rebuilt,{...arrivalAttitude(plan.pose),x:plan.pose.x,y:plan.pose.y,z:plan.pose.z,blockedReason:null,wheelFloor:plan.pose.y,groundFall:!helmPowered(rebuilt),groundVy:0});
  if(rebuilt.netPilot)rebuilt.netPilot={...rebuilt.netPilot,input:Array(7).fill(0)};
  brakeVehicle(rebuilt);resetHelmTrim(rebuilt);queueArrivalDrop(rebuilt,plan);
  platformDemo=rebuilt;
  const previous=[player.x,player.y,player.z];
  const hostArrival=plan.arrivals.find(r=>r.actor===player);
  if(hostArrival)[player.x,player.y,player.z]=hostArrival.at;
  if(!saveWorld(false)){
    platformDemo=v;[player.x,player.y,player.z]=previous;
    if(old)try{writeVehicleRecovery(old);}catch{}
    return 'Could not save. The damaged vehicle was kept.';
  }
  if(hostArrival){putPlatformRider(...hostArrival.at);vitals.resetFall();savePosition();}
  if(helmCamera?.rig===v)helmCamera.rig=rebuilt;
  if(rigGuide?.vehicle===v)rigGuide.vehicle=rebuilt;
  pressed.clear();stopMining();
  const landings=new Map(plan.arrivals.filter(r=>byActor.has(r.actor)).map(r=>[byActor.get(r.actor),r.at]));
  const pilot=rebuilt.netPilot?.id,order=[...landings].sort(([a],[b])=>Number(b===pilot)-Number(a===pilot));
  room.publishWarpCue(['arrivalCrew',...crew]);
  room.relocateVehicleRiders(new Map(order),95);
  syncRoomHull(rebuilt,'home',landings);
  updateChunkWindow();updateTarget();
  return restore.length?'Blueprint restored: '+restore.length+' blocks.':'Vehicle returned home.';
}
function warpVehicleHomeNow(fixedRest=null){
  if(!pilotedVehicleForWarp())return false;
  const p=getVehicleHome();
  if(!p){showToast('Place and use a Vehicle Home Pad first.');return false;}
  const [x,y,z]=p;world.ensure(chunkCoord(x),chunkCoord(z));
  if(!isVehicleHome(getBlock(x,y,z)?.type)){showToast('Vehicle Home Pad is missing. Set a new one.');return false;}
  const v=platformDemo;
  const yaw=vehicleHomeYaw(v,rigRead(...p));
  if(!v?.repair?.size)return warpPilotedVehicle(x,z,y+1,'Vehicle returned home',true,fixedRest,yaw);
  const {rebuilt,salvage,restore}=warpHomeBlueprint(v);
  // Never silently swallow cargo stored inside a makeshift station.
  if(salvage.some(b=>stationLoot(b.id,cargoKey(b.x,b.y,b.z)).length)){
    showToast('Empty temporary chests and furnaces before restoring the blueprint.');return false;
  }
  if(!prepareVehicleWarp(rebuilt,x,z,y+1,[{actor:player,height:player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT}],true,[],true,fixedRest,yaw)){
    showToast('No safe room to restore the blueprint at Vehicle Home.');return false;
  }
  let old,returns;
  try{
    old=readVehicleRecovery();
    returns=mergeRecovery(old,salvage.filter(b=>recoverablePart(b.id)).map(b=>repairRefund(b.id)).filter(s=>isKnownItem(s.id)));
    if(!returns)throw Error('Vehicle Home recovery is full. Withdraw some blocks first.');
    if(salvage.length)writeVehicleRecovery(returns);
  }catch(e){showToast(e.message);return false;}
  const prevPos=[player.x,player.y,player.z];
  platformDemo=rebuilt;
  if(!warpPilotedVehicle(x,z,y+1,'Blueprint restored · '+restore.length+' blocks',true,fixedRest,yaw)||!saveWorld(false)){
    platformDemo=v;[player.x,player.y,player.z]=prevPos;
    if(salvage.length)try{writeVehicleRecovery(old);}catch{}
    updateChunkWindow();updateTarget();showToast('Could not restore: the vehicle and blueprint were kept.');return false;
  }
  savePosition();
  return true;
}
function warpPilotedVehicle(x,z,y,label,checkRiders=false,fixedRest=null,yaw){
  const v=pilotedVehicleForWarp();
  if(!v){showToast('Stay on the deck and use the Helm to warp the vehicle.');return false;}
  const riders=[{actor:player,height:player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT}];
  const plan=prepareVehicleWarp(v,x,z,y,riders,checkRiders,[],true,fixedRest,yaw);

  if(!plan){showToast('No room for the whole vehicle below the world height limit.');return false;}
  Object.assign(v,{...arrivalAttitude(plan.pose),x:plan.pose.x,y:plan.pose.y,z:plan.pose.z});
  brakeVehicle(v);resetHelmTrim(v);pressed.clear();v.blockedReason=null;v.wheelFloor=v.y;
  v.groundFall=!helmPowered(v);v.groundVy=0;queueArrivalDrop(v,plan);
  for(const {actor,at} of plan.arrivals){
    [actor.x,actor.y,actor.z]=at;
    resetPlayerImpulse(actor);
  Object.assign(actor,{velocityX:0,velocityY:0,velocityZ:0,jumpOrigin:null,grounded:true,moving:false,gliding:false});
  }
  playerStepRamp=null;clearRunAndMantle();creativeFlying=false;flightTap.reset();resetHandSwing();stopMining();
  movementPose.reset();cpmLocomotion.reset();vitals.resetFall();
  updateChunkWindow();updateTarget();queueSave(false);
  showToast(label+(plan.raised?' (raised '+plan.raised+' blocks for clearance)':''));
  return true;
}
function prepareVehicleWarp(v,x,z,y,riders=[],checkRiders=false,bystanders=[],arrival=false,fixedRest=null,arrivalYaw){
  return planVehicleWarp(v,x,z,y,WORLD_CEILING+1,riders,{
    drop:arrival?VEHICLE_ARRIVAL_DROP:0,fixedRest,arrivalYaw,
    prepare(box){
      // Keep one extra block around the hull for an overhanging rider.
      if([box[0],box[2],box[3],box[5]].some(n=>Math.abs(n)>1e6))return false;
      for(let a=chunkCoord(Math.floor(box[0]-1));a<=chunkCoord(Math.floor(box[3]+1));a++)
        for(let b=chunkCoord(Math.floor(box[2]-1));b<=chunkCoord(Math.floor(box[5]+1));b++)world.ensure(a,b);
      return true;
    },
    terrainBlocked:pose=>rigTerrainBlocked(pose,null,{allParts:true})||bystanders.some(a=>vehicleCollides(pose,rigRiderBox(a.x,a.y,a.z,a.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT))),
    riderBlocked:(at,height,pose)=>terrainPlayerCollides(...at,height)||checkRiders&&vehicleCollides(pose,rigRiderBox(...at,height)),
  });
}
const corePrefsKey=()=>inRoomSave()?'wildgrid-online-core-marks:'+(activeWorld?.coreWorldKey??activeWorld?.id):
  worldSlotKey(WORLD_SAVE_FIELDS[mode+'CoreMarks']);
function currentCorePrefs(){
  const key=corePrefsKey();
  if(corePrefs?.key===key)return corePrefs.data;
  let rows=[];
  try{rows=validCoreMarkPrefs(JSON.parse(localStorage.getItem(key)||'[]'));}catch{}
  const data=new Map(rows.map(r=>[coreMarkKey(r[0]),r]));
  corePrefs={key,data};return data;
}
function commitCorePrefs(next){
  const key=corePrefsKey();
  try{localStorage.setItem(key,JSON.stringify([...next.values()]));}
  catch{showToast('Could not save Core mark.');return false;}
  corePrefs={key,data:next};return true;
}
function transferCoreMark(from,to=null){
  if(!validCorePoint(from)||to&&(!validCorePoint(to)||coreMarkKey(from)===coreMarkKey(to)))return;
  const k=coreMarkKey(from),data=currentCorePrefs(),row=data.get(k);
  if(!row)return;
  const next=new Map(data);next.delete(k);
  if(to)next.set(coreMarkKey(to),[to,...row.slice(1)]);
  commitCorePrefs(next);
}
function coreRows(){
  if(!started)return [];
  const live=platformDemo?.assembled&&!roomWorld?platformDemo:null;
  let points;
  if(roomWorld)points=roomWorld.isHost?roomCoreAccess?.owned(roomWorld.member)??[]:remoteOwnedCores;
  else{
    const key=worldKey();
    if(coreIndex?.key!==key||coreIndex.rev!==coreRevision){
      const guestClaims=new Set(readCoreOwners().filter(Array.isArray).map(row=>coreMarkKey(row.slice(0,3))));
      coreIndex={key,rev:coreRevision,points:world.serialize()
        .filter(row=>vehicleCore(row[3])&&validCorePoint(row.slice(0,3))&&!guestClaims.has(coreMarkKey(row.slice(0,3))))
        .map(row=>row.slice(0,3))};
    }
    points=coreIndex.points;
  }
  const prefs=currentCorePrefs();
  const marks=points.filter(p=>!live||!live.markerOrigin||coreMarkKey(p)!==coreMarkKey(live.markerOrigin))
    .map(p=>makeCoreMark(p,p,prefs.get(coreMarkKey(p))));
  if(live){
    const point=live.markerOrigin??[Math.round(live.x),Math.max(1,Math.min(WORLD_CEILING,Math.round(live.y))),Math.round(live.z)];
    if(validCorePoint(point))marks.push(makeCoreMark(point,vehicleOrigin(live,.5,.5,.5),prefs.get(coreMarkKey(point)),true,live.pilot||rigOnDeck(live,player)));
  }
  return marks;
}
function saveCoreMark(row){
  const now=coreRows().find(p=>p.coreKey===row.coreKey);if(!now)return false;
  const next=new Map(currentCorePrefs());
  const [pref]=validCoreMarkPrefs([[now.coreOrigin,row.name,row.color,row.icon,row.hidden===true]]);
  if(!pref)return false;
  if(!next.has(now.coreKey)&&next.size>=1024)return false;
  next.set(now.coreKey,pref);return commitCorePrefs(next);
}
const CORE_WARP_DELAY=5000,CORE_WARP_COOLDOWN=60000;
let pendingCoreWarp=null;const coreWarpCooldowns=new Map();
const coreWarpCooldownKey=()=>worldKey()+':core-warp-until';
function canCoreWarp(action='go'){return started&&!roomWorld&&!inRoomSave()&&!debugFlight&&!isDead()&&
  (mode==='creative'||mode==='survival'&&action==='go');}
const coreWarpNeedsCharge=()=>mode==='survival';
function finishCoreWarp(message=null){
  const p=pendingCoreWarp;pendingCoreWarp=null;
  if(p&&message)showToast(message);
}
function beginCoreWarp(pin,now=performance.now(),wall=Date.now()){
  if(pendingCoreWarp){showToast('Already charging a Core warp.');return false;}
  const key=coreWarpCooldownKey();
  let until=coreWarpCooldowns.get(key)??0;
  try{until=Math.max(until,Number(gameStorage.getItem(key))||0);}catch{}
  if(until>wall){showToast('Core warp ready in '+Math.ceil((until-wall)/1000)+'s.');return false;}
  if(platformDemo?.pilot||!player.grounded||Math.hypot(player.velocityX,player.velocityZ)>.15){
    showToast('Leave the Helm and stand still to warp.');return false;
  }
  pendingCoreWarp={id:pin.coreKey,name:pin.name,world:worldKey(),feet:[player.x,player.y,player.z],until:now+CORE_WARP_DELAY,last:5,hurt:avatarHurtAt};
  showToast('Warp to '+pin.name+': 5s. Stand still.');
  return true;
}
function stepCoreWarp(now=performance.now(),wall=Date.now()){
  const p=pendingCoreWarp;if(!p)return false;
  if(!canCoreWarp()||p.world!==worldKey()||document.hidden){finishCoreWarp();return false;}
  if(!playing||platformDemo?.pilot||!player.grounded||avatarHurtAt!==p.hurt||
      Math.hypot(player.x-p.feet[0],player.y-p.feet[1],player.z-p.feet[2])>.085||
      Math.hypot(player.velocityX,player.velocityZ)>.15){
    finishCoreWarp('Core warp canceled. Stand still to charge it.');return false;
  }
  const seconds=Math.ceil((p.until-now)/1000);
  if(seconds>0){if(seconds!==p.last){p.last=seconds;showToast('Warp to '+p.name+': '+seconds+'s. Stand still.');}return false;}
  finishCoreWarp();
  if(!coreWarp({coreKey:p.id},'go',true))return false;
  const until=wall+CORE_WARP_COOLDOWN;
  const key=coreWarpCooldownKey();coreWarpCooldowns.set(key,until);
  try{gameStorage.setItem(key,String(until));}catch{}
  return true;
}
function coreWarp(pin,action,charged=false){
  if(!canCoreWarp(action))return false;
  const current=coreRows().find(p=>p.coreKey===pin.coreKey);if(!current){showToast('This Core is gone.');return false;}
  if(action==='go'&&coreWarpNeedsCharge()&&!charged)return beginCoreWarp(current);
  const point=current.coreOrigin,live=platformDemo?.assembled?platformDemo:null,
    livePoint=live&&(live.markerOrigin??[Math.round(live.x),Math.max(1,Math.min(WORLD_CEILING,Math.round(live.y))),Math.round(live.z)]);
  const v=live&&coreMarkKey(livePoint)===pin.coreKey?live:null;
  try{
    if(action==='go'){
      if(mode==='creative'&&live?.pilot){
        if(v===live){showToast('You are already on this vehicle.');return false;}
        return beginVehicleJump(undefined,false,[point[0],point[2],point[1]+1]);
      }
      let feet=null;
      if(v){
        const places=[[0,0,0],...v.hull];
        for(const [x,y,z] of places){
          const q=vehicleOrigin(v,x+.5,y+1.003,z+.5);
          if(charged){
            const x0=chunkCoord(q[0]-PLAYER_RADIUS),x1=chunkCoord(q[0]+PLAYER_RADIUS);
            const z0=chunkCoord(q[2]-PLAYER_RADIUS),z1=chunkCoord(q[2]+PLAYER_RADIUS);
            for(let a=x0;a<=x1;a++)for(let b=z0;b<=z1;b++)world.ensure(a,b);
          }
          const floor=rigSafeFooting(v,...q,PLAYER_HEIGHT);
          if(floor!==null&&(!charged||!waterAt(q[0],floor+.12,q[2])&&!waterAt(q[0],floor+EYE_HEIGHT,q[2])&&
            !world.lavaSurface(Math.floor(q[0]),Math.floor(floor),Math.floor(q[2])))){feet=[q[0],floor,q[2]];break;}
        }
      }else{
        const [x,y,z]=point;
        if(!vehicleCore(rigRead(x,y,z)))throw Error('This Core is gone.');
        for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[2,0],[0,2],[-2,0],[0,-2]]){
          const X=x+dx+.5,Z=z+dz+.5;world.ensure(chunkCoord(Math.floor(X)),chunkCoord(Math.floor(Z)));
          for(const dy of [1,0,-1,2,3]){
            const Y=y+dy+.003;
            if(Y<1||Y+PLAYER_HEIGHT>WORLD_CEILING+1||playerCollides(X,Y,Z,PLAYER_HEIGHT)||
               !playerCollides(X,Y-.075,Z,.10)||waterAt(X,Y+.1,Z)||
               world.lavaSurface(Math.floor(X),Math.floor(Y),Math.floor(Z)))continue;
            feet=[X,Y,Z];break;
          }
          if(feet)break;
        }
      }
      if(!feet)throw Error('There is no safe place to stand near this Core.');
      leaveRigHelm(false);putPlatformRider(...feet);vitals.resetFall();updateChunkWindow();updateTarget();savePosition();
      showToast('Warped to '+current.name);return true;
    }
    if(v&&rigOnDeck(v,player)){showToast('You are already on this vehicle.');return false;}
    if(!v&&platformDemo)throw Error('Dock the current vehicle before bringing another Core here.');
    if(!v&&!readRigSelection(point)){
      const id=rigRead(...point);
      if(!vehicleCore(id))throw Error('This Core is gone.');
      const [x,z]=nearCoreDestination(3);
      world.ensure(chunkCoord(x),chunkCoord(z));let y=Math.max(1,Math.floor(player.y));
      while(y<=WORLD_CEILING&&getBlock(x,y,z))y++;
      if(y>WORLD_CEILING||Math.abs(x)>999980||Math.abs(z)>999980)throw Error('No open spot for this Core.');
      world.edit(...point,null);world.edit(x,y,z,id);
      if(!saveWorld(false)){world.edit(x,y,z,null);world.edit(...point,id);throw Error('Could not save the relocated Core.');}
      transferCoreMark(point,[x,y,z]);showToast(current.name+' moved here');return true;
    }
    if(pendingVehicleJump){showToast('A vehicle jump is already charging.');return false;}
    if(v?.pilot){showToast('Exit the Helm before recalling this vehicle.');return false;}
    const selection=v?null:readRigSelection(point),shape=selectionPlan(point,selection,validRoomCell);
    // Estimate the docked hull radius without assembling or removing any world cells.
    const span=shape?.points?.reduce((n,p)=>Math.max(n,Math.hypot(p[0]-point[0],p[2]-point[2])),0);
    const box=shape?.box,boxSpan=box?Math.hypot(...[0,2].map(i=>Math.max(...box.map(p=>Math.abs(p[i]-point[i]))))):null;
    const radius=v?.turnRadius??span??boxSpan??18;
    const [x,z]=nearCoreDestination(radius+3),target=[x,z,Math.floor(player.y)];
    pendingVehicleJump={rig:v,actor:undefined,bring:true,source:point.slice(),target,name:current.name,world:worldKey(),
      dest:[x,target[2],z],radius,until:performance.now()+JUMP_CHARGE_MS,warm:warmJumpChunks(v??{turnRadius:radius},x,z),keep:new Set()};
    paintVehicleCountdown(performance.now());return true;
  }catch(e){showToast(e.message);return false;}
}
function nearCoreDestination(distance){
  return [Math.floor(player.x+Math.sin(player.yaw)*distance),Math.floor(player.z-Math.cos(player.yaw)*distance)];
}
function moveEmptyRig(v,plan){
  Object.assign(v,{...arrivalAttitude(plan.pose),x:plan.pose.x,y:plan.pose.y,z:plan.pose.z});
  brakeVehicle(v);resetHelmTrim(v);v.blockedReason=null;v.wheelFloor=v.y;
  v.groundFall=!helmPowered(v);v.groundVy=0;v.running=true;queueArrivalDrop(v,plan);
}
let pingPress=null;
function canPing(){return started&&playing&&!worldMap?.isOpen&&!gameChat?.isOpen&&!gameOptions.isOpen&&!animationMenu.open&&!avatarDialog.open&&ui.inventory.hidden&&ui.pause.hidden&&!isDead();}
function cancelPing(){if(pingPress){clearTimeout(pingPress.timer);pingPress=null;}}
function startPing(input){
  if(!canPing()||pingPress)return;
  const press=pingPress={input,held:false,timer:0};
  press.timer=setTimeout(()=>{
    if(pingPress!==press||!canPing())return;
    press.held=true;worldMap?.show('pins');
  },440);
}
function finishPing(input){
  if(!pingPress||pingPress.input!==input)return;
  const held=pingPress.held;cancelPing();
  if(held||!canPing())return;
  const target=castBlockRay(112);
  if(!target){showToast('Aim at a block to mark it');return;}
  const type=getBlock(target.x,target.y,target.z)?.type;
  const name=mode==='survival'&&(type===RITUAL_ALTAR?'Veiled Altar':type===ARRAY_CORE||type===ARRAY_CHARGED?'Resonance Array':type===ARCHIVE?ARCHIVE_NAME:null);
  const action=worldMap?.addPing(target,name?{name}:undefined);
  if(action)showToast(action==='removed'?'Waypoint removed':'Waypoint marked');
  else showToast('Could not add waypoint. Check your saved marks.');
}
function markPartyBeacon(){
  if((roomWorld?.partyStatus()?.members.length??0)<2){showToast('Join a party with at least two players first');return;}
  const target=castBlockRay(112);
  if(!target){showToast('Aim at a block to place a party beacon');return;}
  if(!roomWorld.partyAction(['beacon',[target.x,target.y,target.z]]))showToast('Party beacon unavailable. Try again shortly.');
}
function installWorldMap(){
  worldMap=makeWorldMap(document.querySelector('.game-shell'),{
    sample:(x,z)=>vistaSurface(x,z,profile),
    skyWhale:()=>started&&(drawSkyWhale||mobAppearances.has('sky-whale'))?currentSkyWhale():null,
    caveChunks:()=>world.chunks.values(), material:id=>BLOCK_BY_ID.get(id),
    underground:p=>{
      const x=Math.floor(p.x),z=Math.floor(p.z),cx=chunkCoord(x),cz=chunkCoord(z),c=world.chunks.get(cx+','+cz);
      const y=Math.floor(p.y),col=c?.blocks.columns[(z-cz*CHUNK_SIZE)*CHUNK_SIZE+x-cx*CHUNK_SIZE];
      if(!col)return null;
      if(col.top<y+2)return false;
      return world.getTop(x,z,id=>!!id&&!BLOCK_BY_ID.get(id)?.fluid&&!BLOCK_BY_ID.get(id)?.plant&&!BLOCK_BY_ID.get(id)?.cutout)>=y+2;
    },
    tree:(x,z)=>vistaTree(x,z,profile),
    paint:s=>s.wet?s.color:vistaFaceColor(s.id,'top',s.biome,s.color),
    player:()=>player,route:waypointRoute,companions:npcMapMarks,trackCompanion:selectNpcTrack,
    orderCompanion:mapNpcOrder,helperRoute:npcMapDebugPath,
    recallCompanions:()=>{const recall=recallNpcHelpers();if(!recall)return false;showToast(recall.text);return true;},
    expeditionEntries:()=>expedition.read(),camp:()=>dayClock.camp,expeditionEnabled:()=>mode==='survival'&&!roomWorld,
    pinKey:()=>worldKey()+'-map-pins-v1',pinStorage:()=>gameStorage,room:()=>roomWorld, canTeleport:canMapTeleport, teleport:mapTeleport,
    warpingVehicle:()=>roomWorld?onlineVehicleHomeReady():!!pilotedVehicleForWarp(),vehicleHome:warpVehicleHome,personalHome:()=>openPersonalWarp(false),
    corePins:coreRows,saveCorePin:saveCoreMark,canCoreWarp,coreWarpNeedsCharge,coreWarp,
    canShow:()=>started&&!isDead()&&(worldMap?.isOpen||hudVisible&&playing&&!gameChat?.isOpen),
    showMini:()=>!touch?.enabled||document.body.classList.contains('touch-minimap'),
    onOpen(){
      if(!started||!playing||isDead()||avatarDialog.open||gameChat?.isOpen||!ui.inventory.hidden||
         !ui.pause.hidden||animationMenu.open||gameOptions.isOpen)return false;
      mapRelock=mapUnlockPending=document.pointerLockElement===canvas;
      playing=false;pressed.clear();mouseDragging=false;stopMining();flightTap.reset();
      if(mapRelock)document.exitPointerLock();
      queueMicrotask(()=>touch?.sync());return true;
    },
    onClose(resume){
      pressed.clear();mouseDragging=false;
      if(resume){playing=started&&!isDead();if(playing){canvas.focus();if(mapRelock)requestPointer();}}
      mapRelock=false;touch?.sync();
    },
  });
}
function switchWorld(next,worldChoice=null){
  clearPlayerNpcs();
  anomalies.reset();
  if(started&&!titlePanorama)saveCreativeWeather();
  weatherView.reset();drawPrecipitation?.reset();snowCover?.reset();weatherParticles=snowDrawn=weatherSnowAmount=weatherSnowPreview=snowStride=0;snowFoot=1;
  weatherPreset=seasonPreview='auto';weatherSample=null;weatherSampleAt=0;
  coreIndex=null;corePrefs=null;
  digProgress.clear();digCracks.clear();
  if(!platformDemo?.assembled)platformDemo=null;
  closeRigPick(false);rigSelections.clear();rigGuide=null;rigIssue=null;
  resonance.reset();
  mobChunkSession=null;wildlife.setPersistence(null);nextMobCheckpoint=0;
  closeSkills(false);if(mode==='survival'&&!titlePanorama)mastery.save();chainCount=chainUntil=0;
  clearRunAndMantle();
  tableSelection=null;voidSwimmer=null;wallWatcher.reset();nextHauntCheck=0;cancelThrow();resetHandSwing();
  damageCue.clear();damageCamera.clear();bodyImpact.clear();avatarHurtAt=-Infinity;resetShadeExposure();gameChat?.reset();
  endDebugFlight();playerStepRamp=null;creativeFlying=false;flightTap.reset();
  mobs.reset();drawGloam?.clear?.();artCorpses.length=0;wildlife.reset();currentMob=currentWild=null;
  const separate=!worldChoice&&primaryProfile(next)==='legacy';
  if(titlePanorama||next!==mode||worldChoice?.id!==activeWorld?.id||worldChoice?.id?.startsWith('room:')||separate!==separateHighlands){
    if(saveTimer||world.lavaDirty||platformDemo?.assembled)saveWorld(false);
    platformDemo=null;
    titlePanorama=false;clearChunks();world.clearEdits();mode=next;activeWorld=worldChoice;separateHighlands=separate;generateWorld();
    if(mode==='creative')loadHotbar();
    survival=newInventory();
  }
  furnaces.load();
  creativeWeatherSeconds=creativeWeatherSave=0;
  let resumedRider=false;
  if(mode==='survival'){mastery.load();vitals.load();dayClock.load();farm.load();grassGrowth.load();farmElapsed=nextGrassScan=0;
    try{drops.load(JSON.parse(survivalStorage.getItem(DROP_KEY)||'[]'));}catch{drops.clear();}dropsDirty=false;
  }else{
    try{drops.load(JSON.parse(survivalStorage.getItem(DROP_KEY)||'[]'));}catch{drops.clear();}dropsDirty=false;
    try{const minute=JSON.parse(survivalStorage.getItem(CREATIVE_CLOCK_KEY));creativeMinute=validClockMinute(minute)?minute:null;}catch{creativeMinute=null;}
    try{const saved=JSON.parse(survivalStorage.getItem(CREATIVE_WEATHER_KEY));if(Number.isFinite(saved)&&saved>=0&&saved<=1e10)creativeWeatherSeconds=saved;}catch{}
    if(!inRoomSave()&&!(resumedRider=restoreSavedRigRider())&&!restoreCreativePosition()){
      player.x=7.5;player.z=.5;player.y=groundHeight(7,0)+1.001;
    }
  }
  glideTestButton.hidden=mode==='survival';
  try{
    if(mode==='survival'&&!(resumedRider=restoreSavedRigRider())){
      const saved=JSON.parse(survivalStorage.getItem(SURVIVAL_POS));
      if(Array.isArray(saved)&&saved.length===3&&saved.every(Number.isFinite)&&Math.max(...saved.map(Math.abs))<1e6){
        const [x,y,z]=saved;
        for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)world.ensure(chunkCoord(x)+dx,chunkCoord(z)+dz);
        if(!playerCollides(x,y,z,PLAYER_HEIGHT)&&playerCollides(x,y-.06,z,.06)){
          player.x=x;player.y=y;player.z=z;updateChunkWindow();
        }else if(!isDead()){
          // A generated cave may have replaced an unedited natural floor. Prefer the safe floor below.
          let recovered=false;
          if(y<groundHeight(x,z))for(let floor=Math.floor(y);floor>=1&&floor>=y-16;floor--){
            const feet=floor+.001;
            if(!playerCollides(x,feet,z,PLAYER_HEIGHT)&&playerCollides(x,feet-.06,z,.06)){
              player.x=x;player.y=feet;player.z=z;updateChunkWindow();recovered=true;break;
            }
          }
          // Reuse the old horizontal location when worldgen changed the ground.
          // Only fall back to camp/spawn if the local column can't fit the player.
          if(!recovered){
            const bx=Math.floor(x),bz=Math.floor(z);
            let candidate=world.roofY(bx,bz)+1.001;
            while(candidate<=WORLD_CEILING+1&&playerCollides(x,candidate,z,PLAYER_HEIGHT))candidate+=1;
            if(candidate<=WORLD_CEILING+1&&!playerCollides(x,candidate,z,PLAYER_HEIGHT)&&
              (playerCollides(x,candidate-.06,z,.06)||waterAt(x,candidate,z))){
              player.x=x;player.y=candidate;player.z=z;updateChunkWindow();recovered=true;
            }
          }
          if(!recovered)moveToCamp()||moveToSurvivalSpawn();
        }
      }else if(!isDead())moveToSurvivalSpawn();
    }
  }catch{}
  player.velocityX=player.velocityY=player.velocityZ=0;resetPlayerImpulse(player);riderMotion=riderLaunch=null;player.grounded=resumedRider;player.gliding=player.moving=false;
  if(!resumedRider)player.sneaking=false;
  player.eyeHeight=player.sneaking?SNEAK_EYE:EYE_HEIGHT;player.glideTilt=0;player.jumpOrigin=null;movementPose.reset();cpmLocomotion.reset();vitals.resetFall();
  pressed.clear();selectedSlot=0;emptyHand=false;handButton.textContent='Hand: Hotbar';
  makeHotbar();updateInventoryItems();
}
let mobChunkSession=null,nextMobCheckpoint=0,backupRestoring=false,worldDeleting=false;
function saveMobState(){
  if(!started||inRoomSave()||roomWorld&&!roomWorld.isHost)return;
  try{
    const key=worldSlotKey(MOB_SAVE_KEYS[mode]);
    void wildlife.checkpoint();
    const saved={version:1,wildlife:mobChunkSession?.ready?[]:wildlife.snapshot(),night:mode==='survival'?mobs.snapshot():[]};
    if(saved.wildlife.length||saved.night.length||localStorage.getItem(key)!==null)localStorage.setItem(key,JSON.stringify(saved));
  }catch{}
}
function restoreMobState(){
  if(inRoomSave())return;
  const key=worldSlotKey(MOB_SAVE_KEYS[mode]);
  let saved;
  try{saved=JSON.parse(localStorage.getItem(key));}catch{}
  if(!validMobSave(saved,mode))saved={wildlife:[],night:[]};
  wildlife.restore(saved.wildlife);
  mobChunkSession=makeMobChunkSession(key,saved.wildlife,localStorage,()=>{});
  wildlife.setPersistence(mobChunkSession);
  try{
    if(mode==='survival'&&!isDead()&&gameOptions.values.nightCreatures&&nightAt(dayClock.seconds))
      mobs.restore(saved.night,player,touch?.enabled?2:3);
  }catch{}
}
function restoreSavedRigRider(){
  const v=platformDemo,r=v?.savedRider;
  if(!v?.assembled||!r||inRoomSave()||isDead())return false;
  const ideal=vehicleOrigin(v,...r.feet);
  const choices=[ideal];
  for(const [x,y,z] of [[0,0,0],...v.hull]){
    const b=v.blocks.get(platformKey(x,y,z));
    if(b?.solid)choices.push(vehicleOrigin(v,x+.5,y+b.bounds[4]+.002,z+.5));
  }
  choices.sort((a,b)=>Math.hypot(...a.map((n,i)=>n-ideal[i]))-Math.hypot(...b.map((n,i)=>n-ideal[i])));
  for(const [x,y,z] of choices){
    if(Math.hypot(x-ideal[0],y-ideal[1],z-ideal[2])>5)break;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)world.ensure(chunkCoord(x)+dx,chunkCoord(z)+dz);
    const tall=rigSafeFooting(v,x,y,z,PLAYER_HEIGHT,.4);
    const feet=tall??rigSafeFooting(v,x,y,z,SNEAK_HEIGHT,.4);
    if(feet===null)continue;
    putPlatformRider(x,feet,z);
    player.sneaking=tall===null;
    [player.yaw,player.pitch,player.facingYaw]=r.look;
    player.headPitch=player.pitch;player.headYaw=0;
    updateChunkWindow();return true;
  }
  return false;
}
function validCreativeFeet(feet){
  return Array.isArray(feet)&&feet.length===3&&Number.isFinite(feet[1])&&feet[1]>=1&&
    [feet[0],feet[2]].every(n=>Number.isFinite(n)&&Math.abs(n)<=1e6);
}
function restoreCreativePosition(){
  try{
    const saved=JSON.parse(survivalStorage.getItem(CREATIVE_POS));
    if(!validCreativeFeet(saved?.feet))return;
    const [x,y,z]=saved.feet;
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)world.ensure(chunkCoord(x)+dx,chunkCoord(z)+dz);
    let feet=y;
    if(playerCollides(x,feet,z,PLAYER_HEIGHT))feet=world.roofY(Math.floor(x),Math.floor(z))+1.001;
    if(playerCollides(x,feet,z,PLAYER_HEIGHT))return;
    player.x=x;player.y=feet;player.z=z;
    creativeFlying=saved.flying===true;
    updateChunkWindow();return true;
  }catch{}
}
function savePosition(){
  if(inRoomSave()){saveGuestProgress();return;}
  if(debugFlight||!started)return;
  if(mode==='creative'){
    saveCreativeWeather();
    const feet=[player.x,player.y,player.z];
    if(!platformDemo?.assembled&&platformDemo&&onPlatform(platformDemo,player))return;
    if(validCreativeFeet(feet))
      try{survivalStorage.setItem(CREATIVE_POS,JSON.stringify({feet,flying:creativeFlying}));}catch{}
    return;
  }
  mastery.save();survival.save();vitals.save();dayClock.save();furnaces.save();farm.save();grassGrowth.save();saveDrops(true);
  if(!isDead()&&player.grounded&&!player.gliding)try{survivalStorage.setItem(SURVIVAL_POS,JSON.stringify([player.x,player.y,player.z]));}catch{}
}
function saveCard(capture=false){
  if(!started||titlePanorama||inRoomSave())return;
  let picture=null;
  if(capture&&gl&&!gl.isContextLost())try{
    // Copy the WebGL frame before its drawing buffer is cleared, only when leaving.
    drawScene(0);picture=makeWorldCardImage(canvas);
  }catch{}
  const day=Math.floor((mode==='survival'?dayClock.seconds:creativeWeatherSeconds)/DAY_LENGTH)+1;
  if(saveWorldCard(localStorage,activeWorld?.id??'',mode,cardPlaySeconds,day,picture)){
    cardPlaySeconds=0;
    if(capture)document.dispatchEvent(new Event('wildgrid:world-card'));
  }
}
function returnToTitle(){
  if(signDialog.open){signDialog.close();signEdit=null;}
  if(cutterDialog.open){cutterDialog.close();cutterStation=null;cutterInput=null;}
  if(toolRepairDialog.open){toolRepairDialog.close();repairStation=null;}
  if(ui.multiplayer.open)ui.multiplayer.close();
  if(roomWorld&&!roomWorld.isHost){roomConnection?.close();return;}
  finishCoreWarp();
  closeWarpDialog(false);pendingVehicleJump=observedVehicleJump=vehicleArrivalFx=personalWarpJob=null;warpHud.hidden=true;
  const onTemporaryDeck=mode==='creative'&&platformDemo&&!platformDemo.assembled&&onPlatform(platformDemo,player);
  let savedForCard=false;
  if(platformDemo?.assembled){
    if(!(savedForCard=saveWorld(false))){showToast('Could not save the vehicle. Check browser storage before leaving.');return;}
    leaveRigHelm(false);
  }else{
    if(platformHasCargo(platformDemo)&&!confirm('Leave and discard the temporary test vehicle and its cargo?'))return;
    platformDemo=null;
  }
  automaticDoors.reset();nextAutoDoorTick=0;autoPlayerSince.clear();
  storageMark=null;cancelBuildLine();
  if(roomWorld){roomConnection?.close();return;}
  worldMap?.hide(false);endDebugFlight();
  if(!platformDemo?.assembled)savedForCard=saveWorld(false);
  if(!onTemporaryDeck)savePosition();
  saveDrops();
  if(savedForCard)saveCard(true);
  creativeFlying=false;flightTap.reset();
  fragments.clear();flameCache={key:'',until:0,rows:[]};
  saveMobState();
  titleEcho.reset();
  titleHintAction=null;
  wildlife.setPersistence(null);
  activeWorld=null;archivedEdits=[];separateHighlands=false;
  pressed.clear();playing=started=false;clearPlayerNpcs();anomalies.reset();mobs.reset();drawGloam?.clear?.();artCorpses.length=0;wildlife.reset();currentMob=currentWild=null;
  deathPanel.hidden=true;ui.pause.hidden=true;ui.intro.hidden=false;showGameHud(false);
  prepareTitlePanorama();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  touch?.sync();
}
const loadScreen=window.wildgridLoading;
let worldLoad=null;
const paintLoading=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));

function startWorld(next='creative',id='',room=null,initial=null) {
  resetCombatGear();
  if(started||worldLoad||avatarDialog.open||backupRestoring||worldDeleting)return;
  if(next!=='creative'&&next!=='survival')return;
  const choice=room?{id:'room:'+room.room,name:room.title,mode:next,guestWorldKey:initial?.worldKey,coreWorldKey:initial?.worldKey,seed:initial?initial.seed:room.seed,roomAnchors:initial?.anchors??[],generation:initial?.generation}:id?readSlots(localStorage).find(world=>world.id===id&&world.mode===next):null;
  if(id&&!choice){showToast('World not found');return;}
  const job=worldLoad={room,ready:false,painted:false,pendingEdits:new Map()};
  pressed.clear();
  // Keep the click's user activation for pointer lock and audio.
  if(!room)requestPointer();
  foley.unlock();
  loadScreen.world(choice?.name||(next==='creative'?'Original Creative world':'Original Survival world'));
  void paintLoading().then(()=>{
    if(worldLoad!==job)return;
    if(room){roomStore.clear();roomEditKeys.clear();remoteAvatars?.clear();}
    switchWorld(next,choice);
    if(!room)restoreMobState();
    if(room){
      activateRoom(room);
      if(initial?.rows)applyRoomRows(initial.rows);
      applyRoomRows(job.pendingEdits.values());job.pendingEdits.clear();
      if(playerCollides(player.x,player.y,player.z,PLAYER_HEIGHT))player.y=world.roofY(Math.floor(player.x),Math.floor(player.z))+1.001;
    }
    // Keep the spawn chunk and its neighboring ring ahead of background streaming.
    const x=chunkCoord(player.x),z=chunkCoord(player.z);
    job.chunks=[];
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)job.chunks.push(world.ensure(x+dx,z+dz));
    job.chunks.sort((a,b)=>Math.hypot(a.cx-x,a.cz-z)-Math.hypot(b.cx-x,b.cz-z));
    job.ready=true;
    loadScreen.step(20,'Building nearby terrain','Preparing 0 / 9 chunks around you.');
  }).catch(error=>failWorldLoad(job,error));
}
function failWorldLoad(job,error){
  if(worldLoad!==job)return;
  worldLoad=null;
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  console.error('World loading stopped',error);
  job.room?.close('Could not load the room world.');
  loadScreen.fail('The world could not be prepared. Retry to return to the game menu.');
}
function tickWorldLoad(job){
  if(!job.ready)return;
  try{
    if(!job.painted){
      // No simulation or game draw competes for time while the overlay is up.
      // Fill more of each frame here; keep the tighter budget during play.
      const soloDesktop=!job.room&&!touch?.enabled&&(navigator.hardwareConcurrency??0)>=4;
      const budget=soloDesktop&&glParams.get('spawnMeshBudget')!=='legacy'?14:11;
      rebuildNearbyChunks(job.chunks.length,job.chunks,budget);
      publishMeshEdits();
      const count=job.chunks.filter(chunk=>chunk.meshReady&&!chunk.dirty).length;
      if(count<job.chunks.length){
        loadScreen.step(20+Math.floor(count*70/job.chunks.length),'Building nearby terrain','Preparing '+count+' / '+job.chunks.length+' chunks around you.');
        return;
      }
      loadScreen.step(95,'Rendering the world','Drawing the first view from your spawn point.');
      // Keep the overlay up for the first completed draw.
      drawScene(0);
      job.painted=true;
      return;
    }
    document.querySelector("#host-room-panel").hidden=!!roomWorld;
    ui.intro.hidden=ui.pause.hidden=true;
    cardPlaySeconds=0;
    started=playing=true;if(!job.room&&!roomWorld)restoreNpcRoster();showGameHud(true);
    loadScreen.step(100,'World ready','Entering the world.');
    worldLoad=null;loadScreen.hide();
    if(isDead()){showDeath();return;}
    canvas.focus();
  }catch(error){failWorldLoad(job,error);}
}

function paintArmor(){
  if(lifeHud.hidden||mode!=='survival'){armorHud.hidden=true;return;}
  const items=[...survival.equipment,emptyHand?null:survival.slots[selectedSlot],survival.offhand];
  const signature=items.map(item=>item&&toolLife(item.id)?item.id+':'+(item.wear||0):'').join('|');
  armorHud.hidden=!items.some(item=>item&&toolLife(item.id));
  if(armorHud.dataset.gear===signature)return;
  armorHud.dataset.gear=signature;
  armorHud.replaceChildren();
  items.forEach((item,index)=>{
    const max=item&&toolLife(item.id);
    if(!max)return;
    const left=Math.max(0,max-(item.wear||0)),fraction=left/max;
    const row=document.createElement('div'),track=document.createElement('span'),fill=document.createElement('i'),count=document.createElement('b');
    row.className='skill-meter';
    row.style.setProperty('--lane-color',fraction<=.15?'#ff796d':fraction<=.35?'#ffcf72':'#a4e390');
    row.setAttribute('role','meter');
    row.setAttribute('aria-label',(ARMOR[index]?.slot??(index===4?'Main hand':'Offhand'))+' · '+describeItem(item.id));
    row.setAttribute('aria-valuemin','0');row.setAttribute('aria-valuemax',max);row.setAttribute('aria-valuenow',left);
    track.className='skill-meter-track';fill.style.setProperty('--fill',fraction*100+'%');
    track.append(fill);count.textContent=left;
    row.append(makeUiIcon(item.id),track,count);armorHud.append(row);
  });
}
function paintLife() {
  lifeHud.setAttribute('aria-valuenow',String(vitals.health));
  lifeFill.style.width=(100*vitals.health/MAX_HEALTH)+'%';
  lifeValue.textContent=vitals.health+' / '+MAX_HEALTH;
  paintFood();
}
function paintFood(){
  if(mode!=='survival'||foodHud.hidden)return;
  const food=vitals.food,buffer=vitals.saturation,thai=portalThai();
  const holdsFood=selectedVisual()==='wildberry'||((!roomWorld||roomWorld.isHost)&&offhandItem()==='wildberry');
  if(lastFood===food&&lastBuffer===buffer&&lastFoodHeld===holdsFood&&lastFoodThai===thai)return;
  lastFood=food;lastBuffer=buffer;lastFoodHeld=holdsFood;lastFoodThai=thai;
  const next=holdsFood?vitals.previewMeal(WILDBERRY_FOOD):null;
  const width=n=>(100*n/MAX_FOOD).toFixed(2)+'%';
  const shown=Math.ceil(food),foodGain=(next?.food??food)-food,bufferGain=(next?.saturation??buffer)-buffer;
  foodFill.style.width=width(food);
  foodTrack.style.setProperty('--food-now',width(food));
  foodTrack.style.setProperty('--food-gain',width(foodGain));
  foodTrack.style.setProperty('--buffer-now',width(buffer));
  foodTrack.style.setProperty('--buffer-next',width(next?.saturation??buffer));
  const info=(thai?'อิ่มสำรอง: ':'Fullness reserve: ')+buffer.toFixed(1)+(next?(thai?' | กินแล้ว: อาหาร +':' | If eaten: food +')+foodGain.toFixed(1)+(thai?', อิ่มสำรอง +':', reserve +')+bufferGain.toFixed(1):'');
  const value=shown+' / '+MAX_FOOD;
  foodHud.setAttribute('aria-valuenow',String(shown));
  foodHud.setAttribute('aria-valuetext',value+' | '+info);
  foodValue.textContent=value;
  foodHud.title=info;
}
function showDeath(lootCount=0) {
  clearNpcGoAim();
  npcOrder.close(false);npcAim=null;
  bodyImpact.clear();
  avatarHurtAt=-Infinity;resetShadeExposure();
  playing=false;pressed.clear();mouseDragging=false;player.moving=false;mobs.reset();drawGloam?.clear?.();artCorpses.length=0;currentMob=currentWild=null;
  if(!ui.inventory.hidden)closeInventory(false);
  closeSkills(false);chainCount=chainUntil=0;worldMap?.hide(false);gameChat?.hide();gameOptions.close();closeAvatarMenu();
  resumeAfterAnimation=false;closeAnimationMenu();
  ui.pause.hidden=true;
  deathReason.textContent=({fall:'The fall was too far.',void:'You fell beyond the world.',hunger:'You ran out of food.',gloamling:NIGHT_MOB_NAME+' found you in the dark.',brambleback:'A Brambleback charged you.',shade:'The roaming darkness consumed you.'})[vitals.cause]??'Your journey ended here.';
  if(lootCount>0)deathReason.textContent+=' '+lootCount+' items dropped. '+(gameOptions.values.deathLootBeam?'Follow the gold beacon to recover them.':'Return to your death location to recover them.');
  showGameHud(false);deathPanel.hidden=false;touch?.sync();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  respawnButton.focus({preventScroll:true});
}
function dropSurvivalLoot(cause){
  if(!gameOptions.values.deathLoot||roomWorld)return 0;
  let {x,y,z}=player;
  if(cause==='void'||y<WORLD_FLOOR+.5){
    const bx=Math.floor(x),bz=Math.floor(z);world.ensure(chunkCoord(bx),chunkCoord(bz));
    x=bx+.5;z=bz+.5;y=Math.max(WORLD_FLOOR,world.roofY(bx,bz))+1;
  }
  const pos={x,y:y+.35,z,death:true,delay:0},staged=[];
  const previous=JSON.stringify(drops.snapshot());
  let saved=false;
  const total=survival.transferDeathLoot(
    id=>toolLife(id)>0||['bucket','water_bucket','lava_bucket'].includes(id),
    item=>{
      // A little spread keeps different items from rendering inside one another.
      const i=staged.length,angle=i*2.399963,r=i?Math.min(.95,.39*Math.sqrt(i)):0;
      const px=x+Math.cos(angle)*r,pz=z+Math.sin(angle)*r;
      const free=world.loaded(Math.floor(px),Math.floor(pz))&&!solidBlock(getBlock(Math.floor(px),Math.floor(pos.y),Math.floor(pz)));
      const d=drops.spawn(item,free?{...pos,x:px,z:pz}:pos);
      if(!d)return false;staged.push(d);return true;
    },
    ()=>{try{survivalStorage.setItem(DROP_KEY,JSON.stringify(drops.snapshot()));saved=true;return true;}catch{return false;}},
  );
  if(total<0){
    for(const item of staged){const i=drops.items.indexOf(item);if(i>=0)drops.items.splice(i,1);}
    if(saved)try{survivalStorage.setItem(DROP_KEY,previous);}catch{}
    dropsDirty=true;return 0;
  }
  if(total>0)dropsDirty=false;
  return total;
}
function hurtSurvival(amount,cause,source=null) {

  if(mode!=='survival'||vitals.dead)return;
  const melee=cause==='gloamling'||cause==='brambleback'||cause==='anomaly'||cause==='man-hunter';
  if(melee&&source&&portalSeparates([source.x,source.y+.8,source.z],[player.x,player.y+.9,player.z]))return;
  if(melee&&actionStyle()&&actionDodge.invulnerable)return;
  const ranged=cause==='projectile';
  if((melee||ranged)&&(meleeWeaponBlocks(source,ranged)||shieldBlocks(source,ranged)))return;
  if(melee&&Math.random()<((skill('dodge')?.12:0)+skillBonus('evade'))){showToast('Afterimage / dodged');return;}
  const guard=melee||ranged?survival.wearArmor(!avoidWear('battle_wear')):0;
  const previousHealth=vitals.health;
  const deck=(melee||cause==='fall')&&driverAboard()?driverDeckPerks(skillBonus):null;
  const mobilityGuard=sprintDamageFactor(player,melee||ranged,skill,skillBonus);
  if(!vitals.damage(protectedHit(amount,guard)*mobilityGuard*(melee?(skill('guard')?.84:1)*(1-skillBonus('armor'))*(deck?.melee??1):deck?.fall??1),cause))return;
  const damageTaken=previousHealth-vitals.health;
  if(melee&&cause!=='man-hunter'&&source&&!vitals.dead&&skill('reflect')){
    if(source.key&&Object.hasOwn(ANOMALY_FIELDS,source.key))anomalies.strike(source,damageTaken*.25);
    else if(mobs.strike(source,damageTaken*.25,true)==='down')finishHostile(source);
  }
  if(guard)paintArmor();
  const now=performance.now();avatarHurtAt=now;
  damageCue.flash(player,source);
  damageCamera.hit(damageTaken,cause,now,player,source);
  if(melee||ranged)bodyImpact.hit(player,source,damageTaken,now);
  paintLife();
  if(vitals.dead){worldMap?.markDeath(player.x,player.y,player.z);const lootCount=dropSurvivalLoot(cause);saveWorld(false);savePosition();showDeath(lootCount);}
  else if(cause==='fall')showToast('Fall damage: -'+amount+' health');
  else if(cause==='hunger')showToast('You need food');
  else if(ranged){foley.play('hurt','stone',.8);showToast('Hit by a projectile');}
  else if(cause==='anomaly'){foley.play('hurt','stone',.8);showToast((ANOMALY_FIELDS[source?.key]?.name??'Anomaly')+' hit. Watch its next move.');}
  else if(cause==='brambleback'){foley.play('hurt','stone',.8);showToast('Brambleback hit. Step sideways or give it space.');}
  else if(cause==='gloamling'){
    foley.play('hurt','stone',.8);showToast(guard?'Armor softened the hit. Get into torchlight.':NIGHT_MOB_NAME+' hit. Get into torchlight.');
  }
}
function moveToSurvivalSpawn() {
  // Search the real saved terrain, not the procedural height alone. Never edit blocks on respawn.
  const floorAt=(x,z)=>{
    world.ensure(chunkCoord(x),chunkCoord(z));
    const top=world.roofY(x,z);
    if(top<WORLD_FLOOR)return false;
    const y=top+1.001;
    if(playerCollides(x+.5,y,z+.5,PLAYER_HEIGHT))return false;
    player.x=x+.5;player.y=y;player.z=z+.5;updateChunkWindow();return true;
  };
  for(let r=0;r<=16;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
    if(Math.max(Math.abs(dx),Math.abs(dz))===r&&floorAt(7+dx,dz))return true;
  }
  for(let x=24;x<2048;x+=16)if(floorAt(x,0))return true;
  return false;
}
function campNeighbors(point) {
  const [x,y,z]=point;
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)world.ensure(chunkCoord(x+dx),chunkCoord(z+dz));
  if(!isBed(getBlock(x,y,z)?.type))return null;
  for(const dy of [0,-1,1])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const cx=x+dx,cz=z+dz,feet=y+dy+0.001;
    if(playerCollides(cx+.5,feet-.06,cz+.5,.06)&&!playerCollides(cx+.5,feet,cz+.5,PLAYER_HEIGHT))return [cx+.5,feet,cz+.5];
  }
  return null;
}
function moveToCamp(){
  if(!dayClock.camp)return false;
  const [cx,cy,cz]=dayClock.camp;
  const other=bedPair(cx,cy,cz,world.getMeshType(cx,cy,cz),(a,b,c)=>world.getMeshType(a,b,c)).partner;
  const where=campNeighbors(dayClock.camp)??(other&&campNeighbors(other));
  if(!where)return false;
  [player.x,player.y,player.z]=where;updateChunkWindow();return true;
}
function useCamp(x,y,z){
  const link=bedPair(x,y,z,getBlock(x,y,z)?.type,(a,b,c)=>getBlock(a,b,c)?.type);
  const other=link.partner&&(link.anchor===link.partner?[x,y,z]:link.partner);
  if(!campNeighbors(link.anchor)&&!(other&&campNeighbors(other))){showToast('Clear space next to your bunk first');return;}
  if(waypointRoute.mark?.camp&&!link.anchor.every((v,i)=>v===dayClock.camp?.[i]))waypointRoute.set(null);
  dayClock.setCamp(link.anchor);
  const rested=dayClock.sleep();
  if(rested){mobs.reset();drawGloam?.clear?.();artCorpses.length=0;currentMob=null;}
  paintClock();
  showToast(rested?'Rested until morning. Camp checkpoint saved.':'Camp checkpoint saved. You can sleep after dusk.');
}
function paintClock(){
  const time=mode==='survival'?dayLabel(dayClock.seconds):creativeMinute!==null?dayLabel(daySecondForMinute(creativeMinute)).slice(8):'';
  const forecast=weatherSample,season=forecast?weatherLabel(forecast.season)+' '+forecast.seasonDay+'/'+SEASON_DAYS+' · '+weatherLabel(forecast.kind):'';
  const label=[time,season].filter(Boolean).join(' / ');
  if(clockHud.textContent!==label)clockHud.textContent=label;
}
function respawn() {
  if(!isDead())return;
  if(!moveToCamp()&&!moveToSurvivalSpawn()){showToast('No safe spawn point found');return;}
  vitals.restore();
  player.velocityX=player.velocityY=player.velocityZ=0;
  player.grounded=true;player.sneaking=player.sprinting=player.gliding=player.moving=false;
  player.jumpOrigin=null;player.glideTilt=0;player.verticalTick=.05;player.eyeHeight=EYE_HEIGHT;player.airPose='idle';
  sprintToggled=false;clearRunAndMantle();pressed.clear();movementPose.reset();cpmLocomotion.reset();currentTarget=null;fragments.clear();flameCache={key:'',until:0,rows:[]};
  gaitWeight=gaitFrom=gaitTarget=0;
  deathPanel.hidden=true;playing=true;showGameHud(true);savePosition();touch?.sync();
  canvas.focus();requestPointer();
}
function showGameHud(visible) {
  lifeHud.hidden=!visible||!hudVisible||mode!=='survival';
  skillsLaunch.hidden=lifeHud.hidden;
  skillMeters.show(!skillsLaunch.hidden);
  paintShadeExposure(visible);
  foodHud.hidden=lifeHud.hidden;paintArmor();
  clockHud.hidden=!visible||!hudVisible||mode==='creative'&&!!roomWorld&&creativeMinute===null;
  document.querySelector('#quick-menu-launch').hidden=!visible||!hudVisible;
  chatButton.hidden=!visible||!hudVisible;
  vehiclePreviewButton.hidden=!visible||!hudVisible;
  wardHud.hidden=clockHud.hidden||!mobs.warded;
  if(!clockHud.hidden)paintClock();
  if(!lifeHud.hidden)paintLife();
  ui.hud.hidden = !visible || !hudVisible;
  paintPinnedRecipe();
  ui.crosshair.hidden = !visible;
  ui.targetName.hidden=!visible||(!currentTarget&&!currentMob&&!currentWild);
  if(!visible||!hudVisible){paintEnemyHealth();paceMeter.hidden=true;}
  ui.hotbar.hidden = !visible;
  ui.hint.hidden = !visible;
  ui.hint.classList.toggle('survival-hint',mode==='survival');
}

function showToast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ui.toast.classList.remove('visible'), 1650);
}

function saveWorld(notify) {
  clearTimeout(saveTimer);
  saveTimer=0;
  if(titlePanorama||inRoomSave())return false;
  try {
    const angles=new Map(timberAngles),groups=new Map(timberGroups);
    gameStorage.setItem(worldKey(), JSON.stringify([...treeSaveRows(angles,groups),...archivedEdits,...(platformDemo?.assembled?[packRig(platformDemo)]:[])]));
    if(world.lavaDirty){
      gameStorage.setItem(lavaSaveKey(),JSON.stringify(world.serializeLava()));
      world.lavaSaved();
    }
    try{gameStorage.setItem(forestrySaveKey(),JSON.stringify({...forestry.snapshot(),angles:[...angles],piles:[...groups],pileRoots:timberAnchorRows(groups,timberGroupRoots),pileEdges:timberAnchorRows(groups,timberGroupEdges)}));}catch{}
    gameStorage.setItem(signSaveKey(),JSON.stringify(signText.serialize()));
    saveNpcRoster();
    if(notify)showToast('World saved in this browser');
    return true;
  } catch {
    if(notify)showToast('Could not save world edits: browser storage is unavailable or full');
    return false;
  }
}
function queueSave(notify=true) {
  clearTimeout(saveTimer);
  saveTimer=setTimeout(()=>saveWorld(notify),350);
}
window.addEventListener('pagehide',()=>{if(saveTimer||world.lavaDirty||platformDemo?.assembled||started&&!inRoomSave()&&forestry.hasPendingPlants())saveWorld(false);if(started&&!roomWorld){if(mode==='survival')farm.save();saveDrops();saveNpcRoster();}savePosition();saveMobState();saveCard();roomConnection?.close();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){
  saveCard();
  if(started&&!inRoomSave()){
    saveNpcRoster();
    if(world.lavaDirty||mode==='creative'&&(saveTimer||platformDemo?.assembled))saveWorld(false);
    if(mode==='creative')savePosition();
  }
  saveMobState();
}});

function washWorldDecor(x,y,z,old,medium){
  if(!started||roomWorld&&!roomWorld.isHost||!setEditedBlock(x,y,z,null))return false;
  if(medium==='water'&&mode==='survival'&&!roomWorld&&drops.normalCount()<MAX_WORLD_DROPS){
    const item=old==='torch'||Object.hasOwn(FORESTRY_SAPLINGS,old)?old:CROPS.includes(old)?'berry_seed':null;
    if(item)drops.spawn({id:item,count:1},{x:x+.5,y:y+.50,z:z+.5,vy:.55,delay:.3});
  }
  return true;
}
function setEditedBlock(x, y, z, type, scar=0) {
  if(frameGraph.isVisible){const t=performance.now();try{return commitEditedBlock(x,y,z,type,scar);}finally{editMs+=performance.now()-t;}}
  return commitEditedBlock(x,y,z,type,scar);
}
function commitEditedBlock(x, y, z, type, scar=0) {
  if(!inBuildRange(y))return false;
  if(!canRoomCoreEdit(x,y,z,type))return false;
  if(roomWorld?.isHost&&roomEditKeys.size>=ROOM_EDIT_LIMIT-12&&!roomEditKeys.has([x,y,z].join(','))){
    showToast('Online edit limit reached. Close the room to keep building offline.');return false;
  }
  const before=rigRead(x,y,z),physicalBefore=world.getMeshType(x,y,z);
  for(const [key,row] of digCracks)if(!row.target.platform&&row.target.x===x&&row.target.y===y&&row.target.z===z){digCracks.delete(key);digProgress.clear(key);}
  const clearCover=type===null&&canRoomCoreEdit(x,y+1,z,null)&&Object.hasOwn(BIOME_DECOR,getBlock(x,y+1,z)?.type);
  const affectsGuide=rigGuide?.origin;
  if(world.edit(x,y,z,type,scar)===false)return false;
  if(isLightEmitter(type)||isLightEmitter(physicalBefore))flameCache.until=0;
  if(isSign(physicalBefore)&&physicalBefore!==type)signText.remove(x,y,z);
  if(isDoor(type)||isDoor(before))helperDoorClosers.invalidate(x,y,z);
  if(affectsGuide)rigGuide.lines=null;
  if(rigPick)rigPickGuide=null;
  if(roomCoreAccess&&roomWorld?.isHost){
    const actor=roomEditActor??{id:roomWorld.member,name:roomWorld.name};
    const created=roomCoreAccess.change(actor.id,actor.name,x,y,z,before,type,rigPart(before)===RIG_BASE||rigPart(type)===RIG_BASE||vehicleCore(before)||vehicleCore(type));
    if(created&&!roomEditActor)showToast('You now own this Core.');
  }else if(!roomWorld&&vehicleCore(before)&&!vehicleCore(type)){
    const owners=readCoreOwners(),next=owners.filter(r=>!(r?.[0]===x&&r[1]===y&&r[2]===z));
    if(next.length!==owners.length)saveCoreOwners(next);
  }
  if(vehicleCore(before)&&!vehicleCore(type)){forgetRigSelection([x,y,z]);if(!roomWorld)transferCoreMark([x,y,z]);}
  if(clearCover)world.edit(x,y+1,z,null);
  if(fullFenceNeighbor(physicalBefore)&&!fullFenceNeighbor(type)){
    for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]]){
      const a=x+dx,b=y+dy,c=z+dz,id=world.getMeshType(a,b,c),support=signSupport(id);
      if(support&&a+support[0]===x&&b+support[1]===y&&c+support[2]===z&&canRoomCoreEdit(a,b,c,null)&&setEditedBlock(a,b,c,null)){
        if(mode==='survival'&&!roomWorld&&drops.normalCount()<MAX_WORLD_DROPS)gatherLoot({id:fixtureItem(id),count:1},a,b,c,false);
      }
    }
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const a=x+dx,b=z+dz,id=world.getMeshType(a,y,b),support=ladderSupport(id);
      if(support&&a+support[0]===x&&b+support[2]===z&&canRoomCoreEdit(a,y,b,null)&&setEditedBlock(a,y,b,null)){
        if(mode==='survival'&&!roomWorld&&drops.normalCount()<MAX_WORLD_DROPS)gatherLoot({id:'ladder',count:1},a,y,b,false);
      }
    }
  }
  if(buildingShape(before)?.kind==='stairs'||buildingShape(type)?.kind==='stairs'){
    // Recalculate adjacent corners after placing or removing a stair.
    for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
      const a=x+dx,c=z+dz,id=world.getMeshType(a,y,c);
      const next=resolveStair(id,a,y,c,world.getMeshType);
      if(next!==id)world.edit(a,y,c,next);
    }
  }
  if(!inRoomSave())queueSave();return true;
}

function showVersionStatus(info) {
  if (info?.sourceAvailable) {
    ui.sourcePill.classList.add('ready');
    ui.sourcePill.querySelector('span').textContent = 'WILDGRID READY';
    ui.sourceStatus.classList.add('ready');
    ui.sourceStatus.querySelector('span:last-child').textContent = 'Original local textures ready';
  } else {
    ui.sourcePill.classList.add('error');
    ui.sourcePill.querySelector('span').textContent = 'TEXTURE FALLBACK';
    ui.sourceStatus.classList.add('error');
    ui.sourceStatus.querySelector('span:last-child').textContent = 'Local textures unavailable · using generated test textures';
  }
}

function fallbackTile(name) {
  const canvas2d = document.createElement('canvas');
  canvas2d.width = 16;
  canvas2d.height = 16;
  const context = canvas2d.getContext('2d');
  if(drawRepairBenchTile(name,context)||drawPortalTile(name,context)||drawRigCoreTile(name,context)||name===ARCHIVE&&drawArchive(context)||drawVaultTile(name,context)||drawArrayTile(name,context)||drawRitualTile(name,context)||artSapling(name,context)||drawWitchglass(name,context)||drawCabinetTile(name,context)||drawFixtureTile(name,context)||drawBlockArt(name,context)||drawHighlandTile(name,context)||drawBiomeMaterialTile(name,context)||drawBiomeDecor(name,context))return canvas2d;
  const colors = {
    grass_block_top: ['#77a84a', '#8bbd53', '#67923f'],
    grass_block_side: ['#806044', '#94714f', '#a4bc5a'],
    grass_block_side_overlay: ['#8caf4e', '#9dc65b', '#779a43'],
    dirt: ['#806044', '#8f6a49', '#715438'],
    stone: ['#777a76', '#898b84', '#686b68'],
    cobblestone: ['#70746d', '#8d8e84', '#595e58'],
    sand: ['#c9b66e', '#dbc981', '#b9a65f'],
    oak_log: ['#89653c', '#9c7748', '#74512f'],
    oak_log_top: ['#a68756', '#b99c6d', '#8c6d43'],
    oak_planks: ['#aa8150', '#bd935b', '#957044'],
    oak_leaves: ['#3e7541', '#4f8a48', '#315f39'],
    poplar_log: ['#9d7045', '#b18457', '#805936'],
    poplar_log_top: ['#b89468', '#caa77a', '#98734d'],
    poplar_planks: ['#ba8e5b', '#cea36d', '#a4794b'],
    red_poplar_leaves: ['#a94f3c', '#c56743', '#873d37'],
    orange_poplar_leaves: ['#ca783b', '#dc9146', '#a95631'],
    yellow_poplar_leaves: ['#c4a643', '#ddc454', '#a98e37'],
  };
  const palette = colors[name] || ['#8d8d85', '#a3a39b', '#72736e'];
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const color = palette[Math.floor(hash2(x + name.length * 3, y + name.charCodeAt(0)) * palette.length)];
      context.fillStyle = color;
      context.fillRect(x, y, 1, 1);
    }
  }
  if (name === 'grass_block_side_overlay') {
    context.clearRect(0, 0, 16, 8);
    context.globalAlpha = 0.55;
    context.fillStyle = palette[0];
    context.fillRect(0, 8, 16, 2);
    context.globalAlpha = 1;
  }
  if (name.endsWith('_leaves')) {
    for (let y = 0; y < 16; y += 1) for (let x = 0; x < 16; x += 1) {
      if (hash2(x, y + name.length) > 0.76) context.clearRect(x, y, 1, 1);
    }
  }
  return canvas2d;
}

async function loadTile(name) {
  const art=document.createElement('canvas');art.width=art.height=16;
  if(CABINET_TILES.includes(name))return fallbackTile(name);
  if(drawAstraBlock(name,art.getContext('2d'))||drawPortalTile(name,art.getContext('2d')))return art;
  if(name.startsWith('repair_bench_')||RIG_CORE_TILES.includes(name)||name===MOSAIC||isPuzzleBlock(name)||blockArtNames.has(name)||FIXTURE_TILES.includes(name)||LIMINAL_LIGHTS.includes(name)||CABINET_TILES.includes(name))return fallbackTile(name);
  if(name.startsWith('forestry_sapling')||HIGHLAND_TEXTURE_NAMES.includes(name)||BIOME_MATERIAL_NAMES.includes(name)||(Object.hasOwn(BIOME_DECOR,name)||PEBBLE_SURFACES.includes(name)))return fallbackTile(name);
  try {
    const response = await fetch(`./assets/${name}.png?v=wildgrid-art1`,{signal:AbortSignal.timeout(5500)});
    if (!response.ok) throw new Error('Texture unavailable');
    return await createImageBitmap(await response.blob());
  } catch {
    return fallbackTile(name);
  }
}

// Average the same opaque pixels and biome tint the near terrain uses.
// This keeps material colors consistent without sampling textures in far LOD.
const vistaAtlasColors=new Map(),vistaFaceColors=new Map(),opaqueAtlasTiles=new Set();
function vistaWorkerConfig(p){
  const colors={};
  for(const id of BLOCK_BY_ID.keys())for(const face of ['top','side']){
    const color=vistaFaceColor(id,face,null,null);if(color)colors[id+'/'+face+'/']=color;
    if(p?.city){const aged=vistaFaceColor(id,face,'abandoned_city',null);if(aged)colors[id+'/'+face+'/abandoned_city']=aged;}
  }
  for(const biome of Object.keys(WORLD_BIOMES))for(const face of ['top','side']){
    const color=vistaFaceColor('grass',face,biome,null);if(color)colors['grass/'+face+'/'+biome]=color;
  }
  const shapes={};
  for(const [id,def] of BLOCK_BY_ID){
    if(def.fluid){shapes[id]=false;continue;}
    if(cubeVisualIds.has(fixtureItem(id)))continue;
    if(def.plant){shapes[id]=[[.32,0,.32,.68,Math.min(1,plantTexels(def.plant)/16),.68]];continue;}
    const f=def.partial?furnitureMesh(id):null;
    if(f?.boxes?.length)shapes[id]=f.boxes.map(({bounds:b})=>{
      const [x,z]=rotateXZ(b[0],b[2],f.dir??0),[u,v]=rotateXZ(b[3],b[5],f.dir??0);
      return [Math.min(x,u),b[1],Math.min(z,v),Math.max(x,u),b[4],Math.max(z,v)];
    });
  }
  return {name:p?.name??p,seed:p?.seed,generation:p?.generation,anchors:worldAnchors,colors,shapes,parallel:!touch?.enabled};
}
function vistaFaceColor(id,face,biome,fallback){
  if(!id)return fallback;
  const key=id+'/'+face+'/'+(biome??'');
  if(vistaFaceColors.has(key))return vistaFaceColors.get(key);
  const colors=customAssetModels.get(id)?.faceColors;
  const replacement=colors?.[face==='top'?4:face==='bottom'?5:2]??colors?.[4];
  if(replacement)return biome==="abandoned_city"?cityWearAverage(replacement,cityWearKind(id),face):replacement;
  const avg=vistaAtlasColors.get(textureForFace(id,face));
  if(!avg)return fallback;
  const tint=id==='grass'&&biome&&!cubeTextureIds.has(id)?(biomeTint[biome]??tintFor(id)):tintFor(id);
  const raw=avg.map((v,i)=>v*tint[i]),color=biome==="abandoned_city"?cityWearAverage(raw,cityWearKind(id),face):raw;
  vistaFaceColors.set(key,color);return color;
}
async function loadTextureOverrides(){
  try {
    const response=await fetch('./texture-overrides.php?format=pack1&theme=astra63',{cache:'no-store',signal:AbortSignal.timeout(6000)});
    if(!response.ok)return;
    const listing=await response.json();
    const packed=listing?.version===1&&listing.tiles&&typeof listing.tiles==='object'?listing.tiles:null;
    // Older PHP deployments still return a names-only list.
    const names=packed?Object.keys(packed):listing;
    if(!Array.isArray(names))return;
    const allowed=new Set([...TEXTURE_NAMES.map(name=>name.replace(/^item:/,'')),...blockGlowNames.map(name=>name+'_e'),'amber_lantern_core_e',...LANTERN_LIGHT_TILES.map(name=>name+'_e')]);
    await Promise.all(names.filter(name=>allowed.has(name)).map(async name=>{
      try{
        let blob;
        if(typeof packed?.[name]==='string'){
          const bytes=Uint8Array.from(atob(packed[name]),c=>c.charCodeAt(0));
          blob=new Blob([bytes],{type:'image/png'});
        }else{
          const png=await fetch('./assets/texture-overrides/'+encodeURIComponent(name)+'.png',{cache:'no-store',signal:AbortSignal.timeout(5500)});
          if(!png.ok)return;
          blob=await png.blob();
        }
        const image=await createImageBitmap(blob);
        try{
          if(image.width!==16||image.height!==16)return;
          const tile=document.createElement('canvas');tile.width=tile.height=16;
          tile.getContext('2d').drawImage(image,0,0);
          textureOverrides.set(name,tile);
        }finally{image.close();}
      }catch{}
    }));
  }catch{}
}
const textureOverrides=new Map(),customAssetModels=new Map();
const cubeTextureIds=new Set(),cubeVisualIds=new Set();
let artInstallBusy=false,artInstallAgain=false;
async function refreshArtOverrides(){
  if(artInstallBusy){artInstallAgain=true;return;}
  artInstallBusy=true;
  try{
    do{
      artInstallAgain=false;
      await createAtlas();
      heldRenderer?.invalidate();vertexBindingsStale=true;
      terrainVista?.clear();
      for(const chunk of world.chunks.values()){chunk.dirty=true;chunk.meshEpoch=(chunk.meshEpoch??0)+1;world.syncMeshDirty(chunk);}
    }while(artInstallAgain);
  }catch(err){console.warn('Local art could not be refreshed',err);}
  finally{artInstallBusy=false;}
}
// WebGL 1 permits non-power-of-two atlases but cannot mipmap them directly.
// Pack 8, 4, 2 and 1 pixel levels side by side inside each original tile.
// Empty slots flag cutouts and custom models for unfiltered alpha testing.
function uploadTerrainMips(atlas,names){
  if(!terrainFilter)return;
  const packed=document.createElement('canvas');
  packed.width=atlas.width;packed.height=atlas.height;
  const ctx=packed.getContext('2d');
  for(let size=8;size>=1;size/=2){
    const src=size===8?atlas:packed;
    names.forEach((name,i)=>{
      if(!opaqueAtlasTiles.has(name))return;
      const x=i%ATLAS_COLUMNS*16,y=Math.floor(i/ATLAS_COLUMNS)*16;
      const left=size===8?x:x+16-size*4;
      const dest=x+16-size*2;
      ctx.drawImage(src,left,y,size*2,size*2,dest,y,size,size);
    });
  }
  terrainMips??=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,terrainMips);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,packed);
}
async function createAtlas() {
  textureOverrides.clear();
  const [,localRecords,project]=await Promise.all([
    loadTextureOverrides(),readArt().catch(()=>[]),readProjectArt(),
  ]);
  const projectKeys=new Set(project.records.map(({kind,id})=>kind+'/'+id));
  const records=localRecords.filter(record=>!projectKeys.has(record.key));
  const choose=blockAppearance(localRecords,project.records);
  const blockIds=new Set([...localRecords,...project.records].filter(r=>r.kind==='cube'||r.kind==='model'||r.kind==='display').map(r=>r.id));
  const ids=[...blockIds].filter(canSwitchBlockDisplay);
  const forced=new Set(ids.filter(id=>choose(id).mode==='cube'));
  const active=ids.map(id=>choose(id).active).filter(Boolean);
  const modelRecords=active.filter(r=>r.kind==='model');
  const validTiles=new Set([...TEXTURE_NAMES.filter(n=>!isTerrainVariant(n)).map(n=>n.replace(/^item:/,'')),...blockGlowNames.map(n=>n+'_e'),'amber_lantern_core_e',...LANTERN_LIGHT_TILES.map(name=>name+'_e')]);
  for(const record of records){
    if(record.kind!=='png'||!validTiles.has(record.id))continue;
    try{
      const image=await readTilePng(record.source);
      const tile=document.createElement('canvas');tile.width=tile.height=16;
      try{tile.getContext('2d').drawImage(image,0,0);textureOverrides.set(record.id,tile);}
      finally{image.close();}
    }catch{}
  }
  await Promise.all(project.records.filter(({kind,id})=>kind==='png'&&validTiles.has(id)).map(async ({id})=>{
    try{
      const response=await fetch(projectAssetURL('png',id),{cache:'no-store'});
      if(!response.ok)return;
      const image=await createImageBitmap(await response.blob());
      try{
        if(image.width!==16||image.height!==16)return;
        const tile=document.createElement('canvas');tile.width=tile.height=16;
        tile.getContext('2d').drawImage(image,0,0);textureOverrides.set(id,tile);
      }finally{image.close();}
    }catch{}
  }));
  const cubeTiles=new Map(),converted=new Set();
  for(const record of active){
    if(record.kind!=='cube')continue;
    try{
      let image;
      if(record.source)image=await readCubePng(record.source);
      else {
        const response=await fetch(projectAssetURL('cube',record.id),{cache:'no-store'});
        if(!response.ok)continue;
        image=await createImageBitmap(await response.blob());
      }
      try{
        if(image.width!==96||image.height!==16)continue;
        if(Math.ceil((TEXTURE_NAMES.length+cubeTiles.size+6)/ATLAS_COLUMNS)*16>gl.getParameter(gl.MAX_TEXTURE_SIZE))continue;
        CUBE_FACES.forEach((face,index)=>{
          const tile=document.createElement('canvas');tile.width=tile.height=16;
          tile.getContext('2d').drawImage(image,index*16,0,16,16,0,0,16,16);
          cubeTiles.set(cubeFaceTile(record.id,face),tile);
        });
        converted.add(record.id);
      }finally{image.close();}
    }catch(error){console.warn('Ignored invalid block texture',record.id,error);}
  }
  const loaded = new Map(await Promise.all(TEXTURE_NAMES.filter(n=>!n.startsWith('item:')&&!isTerrainVariant(n)&&!isConnectedGlassTile(n)&&!/^cabinet_row_/.test(n)).map(async (name) => [name,textureOverrides.get(name)??await loadTile(name)])));
  const pixelTile=()=>Object.assign(document.createElement('canvas'),{width:16,height:16});
  const glassBase=loaded.get('clear_glass');
  for(const name of CONNECTED_GLASS_TILES)loaded.set(name,paintConnectedGlass(pixelTile(),glassBase,name));
  for(const name of CABINET_TILES){
    if(!name.startsWith('cabinet_row_'))continue;
    const tile=pixelTile(),face=name.split('_')[2],base=loaded.get('chest_'+face);
    if(!themeCabinetTile(name,tile.getContext('2d'),base))drawCabinetTile(name,tile.getContext('2d'));
    loaded.set(name,tile);
  }
  const nativePlants=new Map();
  for(const [id,block] of BLOCK_BY_ID){
    if(!block.plant||block.rock||block.internal)continue;
    const src=loaded.get(block.textures.front??block.textures.side??block.textures.all);
    if(src)nativePlants.set(plantTextureName(id),paintNativePlant(src,pixelTile(),plantTexels(block.plant)));
  }
  for(const id of forced){
    if(converted.has(id))continue;
    const material=BLOCK_BY_ID.get(id);
    if(material&&!material.partial&&!material.plant&&!material.rock)continue;
    if(Math.ceil((TEXTURE_NAMES.length+nativePlants.size+cubeTiles.size+6)/ATLAS_COLUMNS)*16>gl.getParameter(gl.MAX_TEXTURE_SIZE))continue;
    const sprite=material?null:pixelTile();if(sprite)drawItemIcon(sprite,id);
    for(const face of CUBE_FACES){
      const names=material?.textures,src=sprite??loaded.get(names?.[face]??names?.side??names?.all);
      cubeTiles.set(cubeFaceTile(id,face),paintCubeStock(src,pixelTile(),true));
    }
    converted.add(id);
  }
  const glowTiles=new Map();
  for(const name of blockGlowNames){
    const mask=document.createElement('canvas');mask.width=mask.height=16;
    drawBlockGlow(name,mask.getContext('2d'));glowTiles.set(name,textureOverrides.get(name+'_e')??mask);
  }
  for(const id of LIMINAL_LIGHTS){const c=document.createElement('canvas');c.width=c.height=16;drawWitchglass(id,c.getContext('2d'),true);glowTiles.set(id,c);}
  {const c=document.createElement('canvas');c.width=c.height=16;drawArchive(c.getContext('2d'),true);glowTiles.set(ARCHIVE,c);}
  {const c=document.createElement('canvas');c.width=c.height=16;drawVaultTile(MOSAIC,c.getContext('2d'),true);glowTiles.set(MOSAIC,c);}
  for(const id of ARRAY_GLOW){const c=document.createElement('canvas');c.width=c.height=16;drawArrayTile(id,c.getContext('2d'),true);glowTiles.set(id,c);}
  for(const core of ['amber_lantern_core','echo_lantern_core',...LANTERN_LIGHT_TILES]){
    const lanternGlow=document.createElement('canvas');lanternGlow.width=lanternGlow.height=16;
    drawFixtureTile(core,lanternGlow.getContext('2d'),true);glowTiles.set(core,textureOverrides.get(core+'_e')??lanternGlow);
  }
  const tileSize = 16;
  const columns = ATLAS_COLUMNS;
  const atlas = document.createElement('canvas');
  atlas.width = tileSize * columns;
  const atlasNames=[...TEXTURE_NAMES,...nativePlants.keys(),...cubeTiles.keys()];
  const baseRows=Math.ceil(atlasNames.length/columns);
  const maxModelRows=Math.floor((gl.getParameter(gl.MAX_TEXTURE_SIZE)/tileSize-baseRows)/4);
  const modelSlots=modelRecords.filter(({id})=>!converted.has(id)).slice(0,Math.max(0,maxModelRows*2));
  atlas.height = tileSize * (baseRows+Math.ceil(modelSlots.length/2)*4);
  const context = atlas.getContext('2d', { willReadFrequently: true });
  context.imageSmoothingEnabled = false;
  const glow=document.createElement('canvas');glow.width=atlas.width;glow.height=atlas.height;
  const glowContext=glow.getContext('2d');

  atlasNames.forEach((name, index) => {
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = col * tileSize;
    const y = row * tileSize;
    const glowTile=glowTiles.get(terrainVariantBase(name)??name)??glowTiles.get(name);
    if(glowTile)glowContext.drawImage(glowTile,x,y);
    if(isTerrainVariant(name)){
      const sample=textureTiles.get(terrainVariantBase(name));
      if(sample)paintTerrainVariant(context,name,x,y,sample.x,sample.y);
      return;
    }
    const image = cubeTiles.get(name)??nativePlants.get(name)??loaded.get(name)??document.createElement('canvas');
    if(name.startsWith('item:')){image.width=image.height=tileSize;drawItemIcon(image,name.slice(5));}
    context.drawImage(image, x, y, tileSize, tileSize);
    if (name === 'grass_block_side') {
      const overlay = loaded.get('grass_block_side_overlay');
      const tint = document.createElement('canvas');
      tint.width = tint.height = tileSize;
      const tintContext = tint.getContext('2d');
      tintContext.drawImage(overlay, 0, 0, tileSize, tileSize);
      tintContext.globalCompositeOperation = 'source-in';
      tintContext.fillStyle = '#7cc7a5';
      tintContext.fillRect(0, 0, tileSize, tileSize);
      tintContext.globalCompositeOperation = 'source-over';
      context.save();
      if(!textureOverrides.has(name)&&!textureOverrides.has('grass_block_side_overlay'))context.globalAlpha=.15;
      context.drawImage(tint, x, y, tileSize, tileSize);
      context.restore();
    }
    textureTiles.set(name, { x, y, canvas:image });
  });

  const updatedModels=new Map();
  for(const [index,record] of modelSlots.entries()){
    try{
      let source=record.source;
      if(source===undefined){
        const response=await fetch(projectAssetURL('model',record.id),{cache:'no-store'});
        if(!response.ok)continue;
        source=await response.text();
      }
      const {model,image}=await prepareArtModel(record.id,source);
      const region=artRegion(index,baseRows);
      try{
        context.drawImage(image,region.x,region.y,ART_SHEET,ART_SHEET);
        const art=artVertices(record.id,model,region,atlas.width,atlas.height);
        if(art.world){
          const pixels=context.getImageData(region.x,region.y,ART_SHEET,ART_SHEET).data;
          const src=model.batches.get(0),sums=Array.from({length:6},()=>[0,0,0,0]);
          for(let i=0;i<src.length;i+=36){
            const {x0,x1,y0,y1}=artFaceRect(src,i);
            const sum=sums[art.normals[i/6]];
            for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
              const p=(y*ART_SHEET+x)*4;
              if(pixels[p+3]<255)art.fullCube=false;
              if(pixels[p+3]<108)continue;
              sum[0]+=pixels[p];sum[1]+=pixels[p+1];sum[2]+=pixels[p+2];sum[3]++;
            }
          }
          art.faceColors=sums.map(([r,g,b,n])=>n?[r,g,b].map(value=>value/(255*n)):null);
        }
        updatedModels.set(record.id,art);
      }finally{image.close();}
    }catch(error){console.warn('Ignored invalid local asset model',record.id,error);}
  }
  customAssetModels.clear();
  for(const [id,model] of updatedModels)customAssetModels.set(id,model);
  cubeTextureIds.clear();
  for(const id of converted)cubeTextureIds.add(id);
  cubeVisualIds.clear();for(const id of new Set([...forced,...converted]))cubeVisualIds.add(id);
  textureIndex.clear();
  atlasNames.forEach((name,index)=>textureIndex.set(name,index));
  atlasRows=atlas.height/tileSize;
  atlasCoordinates.clear();
  vistaAtlasColors.clear();vistaFaceColors.clear();opaqueAtlasTiles.clear();
  const pixels=context.getImageData(0,0,atlas.width,atlas.height).data;
  atlasNames.forEach((name,index)=>{
    const x=index%columns*tileSize,y=Math.floor(index/columns)*tileSize,rgb=[0,0,0];
    let samples=0;
    for(let j=0;j<tileSize;j++)for(let i=0;i<tileSize;i++){
      const off=((y+j)*atlas.width+x+i)*4;if(pixels[off+3]<108)continue;
      for(let c=0;c<3;c++)rgb[c]+=pixels[off+c];samples++;
    }
    if(samples)vistaAtlasColors.set(name,rgb.map(v=>v/(samples*255)));
    if(samples===tileSize*tileSize)opaqueAtlasTiles.add(name);
  });
  const oldAtlas=atlasTexture,oldGlow=pilotGlowAtlas;
  gl.activeTexture(gl.TEXTURE0);
  atlasTexture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  uploadTerrainMips(atlas,atlasNames);
  pilotGlowAtlas=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,pilotGlowAtlas);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,glow);
  if(oldAtlas)gl.deleteTexture(oldAtlas);
  if(oldGlow)gl.deleteTexture(oldGlow);
  staticItemIcons.clear();recipeHudKey='';
  makeHotbar();paintPinnedRecipe();
  ui.inventoryItems.replaceChildren();
  if(!ui.inventory.hidden&&mode==="creative")makeInventory();
}

function makeHotbar() {
  const off=survival.offhand;
  offhandHud.hidden=mode!=='survival';
  offhandHud.replaceChildren();
  const tag=document.createElement('span');tag.textContent=gameOptions.keyName('KeyF');offhandHud.append(tag);
  if(mode==='survival'&&off){offhandHud.append(makeUiIcon(off.id));if(off.count>1){const n=document.createElement('small');n.textContent=off.count;offhandHud.append(n);}}
  offhandHud.title='Offhand: '+(off?describeItem(off.id):'Empty');offhandHud.setAttribute('aria-label',offhandHud.title);
  ui.slots.replaceChildren();
  const slots=mode==='survival'?survival.slots.slice(0,9):hotbarBlocks.map(id=>({id,count:null}));
  slots.forEach((stack, index) => {
    const blockId=stack?.id;
    const slot = document.createElement('button');
    slot.className = `slot${index === selectedSlot ? ' selected' : ''}`;
    if(mode==='survival'&&survival.isLocked(index))slot.dataset.packLocked='true';
    slot.type = 'button';
    slot.setAttribute('aria-label', `${index + 1}: ${blockId?describeItem(blockId):'Empty'}`);
    const number = document.createElement('span');
    number.className = 'slot-num';
    number.textContent = String(index + 1);
    slot.append(number);
    if(blockId){slot.append(makeUiIcon(blockId));slot.title=describeItem(blockId);}
    if(mode==='survival'&&toolLife(blockId)){
      const max=toolLife(blockId),left=max-(stack.wear??0),meter=document.createElement('i');
      meter.className='tool-condition';meter.style.setProperty('--condition',(100*left/max)+'%');
      slot.title=describeItem(blockId)+' / '+left+' of '+max+' uses';slot.append(meter);
    }
    if(stack?.count>1){const count=document.createElement('span');count.className='slot-count';count.textContent=stack.count;slot.append(count);}
    slot.addEventListener('click', () => selectBlock(index));
    ui.slots.append(slot);
  });
  updateSelectedName();
}

function thumbnailModel(id){
  const block=BLOCK_BY_ID.get(id);
  if(buildingShape(id))return furnitureMesh(id);
  if(cubeVisualIds.has(id)||isFullGlass(id))return cubeThumbnail;
  if(id===BED_ITEM)return bedItemMesh();
  if(id==='chest'||isRepairBench(id))return furnitureMesh(id);
  return fixtureItemMesh(id)??(block&&!block.plant&&!block.cutout&&!block.rock?cubeThumbnail:null);
}
const cubeThumbnail={boxes:[{bounds:[0,0,0,1,1,1]}]};
function isBlockThumbnail(id){return Boolean(thumbnailModel(id));}
function setUiIcon(img,id){
  img.width=img.height=16;img.alt='';img.draggable=false;img.src=itemIconSource(id);
  img.style.imageRendering=isBlockThumbnail(id)?'auto':'';
}
function makeUiIcon(id){
  const img=document.createElement('img');setUiIcon(img,id);return img;
}
function itemIconSource(id){
  if(staticItemIcons.has(id))return staticItemIcons.get(id);
  if(!staticIconRaster)staticIconRaster=document.createElement('canvas');
  const model=thumbnailModel(id),size=model?BLOCK_THUMBNAIL_SIZE:16;
  const ctx=staticIconRaster.getContext('2d',{willReadFrequently:true});
  if(staticIconRaster.width!==size)staticIconRaster.width=staticIconRaster.height=size;
  else ctx.clearRect(0,0,size,size);
  if(!model||!paintBlockThumbnail(staticIconRaster,id,model,FACE_LIST,
    (tile,face)=>textureTiles.get(tile??textureForFace(id,face))?.canvas)){
    drawItemIcon(staticIconRaster,id);
  }
  const source=staticIconRaster.toDataURL();staticItemIcons.set(id,source);return source;
}

function drawItemIcon(canvas,id){
  const block=BLOCK_BY_ID.get(id);
  if(block){drawBlockIcon(canvas,block);return;}
  const ctx=canvas.getContext('2d');
  const override=textureOverrides.get(id);
  if(override){ctx.imageSmoothingEnabled=false;ctx.drawImage(override,0,0,canvas.width,canvas.height);return;}
  ctx.save();
  ctx.scale(canvas.width/16,canvas.height/16);
  drawItemArt(id,ctx);
  ctx.restore();
}
function drawBlockIcon(canvas, block) {
  const iconContext = canvas.getContext('2d');
  if(block.id===BED_ITEM){
    const head=textureTiles.get('camp_bunk_head_top')?.canvas,foot=textureTiles.get('camp_bunk_foot_top')?.canvas;
    if(head&&foot){
      const w=canvas.width*.60,h=canvas.height*.46,x=(canvas.width-w)/2,y=(canvas.height-h*2)/2;
      iconContext.imageSmoothingEnabled=false;
      iconContext.drawImage(head,x,y,w,h);iconContext.drawImage(foot,x,y+h,w,h);return;
    }
  }
  if(isDoorItem(block.id)){
    const a=textureTiles.get(doorFaceTile(block.id,'top'))?.canvas,b=textureTiles.get(doorFaceTile(block.id,'bottom'))?.canvas;
    if(a&&b){const h=canvas.height/2,w=canvas.width*.54,x=(canvas.width-w)/2;iconContext.imageSmoothingEnabled=false;iconContext.drawImage(a,x,0,w,h);iconContext.drawImage(b,x,h,w,h);return;}
  }
  if(!block.plant&&!block.cutout&&!block.fluid){
    const isChestIcon=block.id==='chest';
    const edge=isChestIcon?13:15, left=isChestIcon?3:1;
    const hinge=4.5, foot=isChestIcon?14:15;
    const cube=[
      ['top',[8,1],[edge,hinge],[left,hinge],0],
      ['left',[left,hinge],[8,8],[left,foot-3.5],.22],
      ['front',[8,8],[edge,hinge],[8,foot],.10],
    ];
    iconContext.save();
    iconContext.scale(canvas.width/16,canvas.height/16);
    iconContext.imageSmoothingEnabled=false;
    for(const [face,a,b,d,shade] of cube){
      const tile=textureTiles.get(textureForFace(block.id,face))?.canvas;
      if(!tile)continue;
      iconContext.save();
      iconContext.transform((b[0]-a[0])/16,(b[1]-a[1])/16,(d[0]-a[0])/16,(d[1]-a[1])/16,a[0],a[1]);
      iconContext.drawImage(tile,0,0);
      if(shade){iconContext.fillStyle='rgba(20,26,28,'+shade+')';iconContext.fillRect(0,0,16,16);}
      iconContext.restore();
    }
    iconContext.restore();
    return;
  }
  const textureName = textureForFace(block.id,'top');
  const tile = textureTiles.get(textureName)?.canvas;
  if (!tile) return;
  iconContext.imageSmoothingEnabled = false;
  iconContext.drawImage(tile, 0, 0, canvas.width, canvas.height);
}

const creativeSearch=document.querySelector('#creative-search');
const creativeTip=document.querySelector('#creative-tooltip');
const creativePack=createCreativePack({
  root:document.querySelector('#creative-catalog'),hotbar:hotbarBlocks,selected:()=>selectedSlot,select:selectBlock,known:isKnownItem,
  icon:makeUiIcon,name:describeItem,hideTip:hideItemTip,showTip:showItemTip,
  save(items){try{gameStorage.setItem(hotbarKey(),JSON.stringify(items));return true;}catch{showToast('Could not save this inventory');return false;}},
  changed(){makeHotbar();paintCreativeBar();updateInventoryItems();},
});
function clearCreativeCursor(){creativePack.clear();}
function carryCreative(id,e){creativePack.catalog(id,e);}
function moveCreativeCursor(e){creativePack.move(e);}
function hideItemTip(){creativeTip.hidden=true;}
function showItemTip(button){
  const name=button.dataset.itemName;
  if(!name||ui.inventory.hidden||(mode==='creative'?creativePack.carrying:survival.held))return;
  creativeTip.textContent=name;creativeTip.hidden=false;
  const r=button.getBoundingClientRect(), w=creativeTip.offsetWidth,h=creativeTip.offsetHeight;
  creativeTip.style.left=Math.max(4,Math.min(innerWidth-w-4,r.left+(r.width-w)/2))+'px';
  creativeTip.style.top=(r.top-h>5?r.top-h-5:r.bottom+5)+'px';
}
const recipeHud=document.querySelector('#recipe-track-hud');
let recipeHudKey='';
function paintPinnedRecipe(){
  const plan=started&&mode==='survival'&&!isDead()&&hudVisible&&ui.inventory.hidden?survival.pinnedRecipe():null;
  recipeHud.hidden=!plan;if(!plan)return;
  const key=JSON.stringify(plan);if(recipeHudKey===key)return;recipeHudKey=key;
  const heading=document.createElement('strong');
  heading.textContent=describeItem(plan.id)+(plan.ready?' · Ready':'');
  const rows=document.createElement('div');rows.className='recipe-track-rows';
  for(const {id,have,need} of plan.ingredients){
    const row=document.createElement('span');row.dataset.ready=String(have>=need);
    const icon=makeUiIcon(id==='plank'?'oak_planks':id);
    const count=document.createElement('b');count.textContent=have+'/'+need;
    row.title=(id==='plank'?'Any planks':describeItem(id))+' '+have+'/'+need;row.append(icon,count);rows.append(row);
  }
  recipeHud.replaceChildren(heading,rows);
}
const creativeTabs=[['all','All',''],['blocks','Blocks','cobblestone'],['gear','Tools and armor','iron_pickaxe'],['nature','Nature','meadow_grass'],['items','Items','iron_ingot']];
let creativeCategory='all';
function catalogCategory(id){
  if(id===RIG_SELECTOR||toolLife(id)||/(?:sword|helmet|boots|chestplate|leggings|bucket|shears|shovel)$/.test(id))return 'gear';
  if(/grass|flower|seed|sapling|leav|mushroom|berry|petal|sand|water|log|pebble|fern/.test(id))return 'nature';
  return BLOCK_BY_ID.has(id)?'blocks':'items';
}
function bindCreativeCatalog(){
  const tabs=document.querySelector('#creative-categories');
  for(const [id,label,item] of creativeTabs){
    const b=document.createElement('button');b.type='button';b.title=label;b.setAttribute('aria-label',label);b.dataset.creativeCategory=id;
    b.className='sv-control sv-book-tab';
    if(item){const c=document.createElement('canvas');c.width=c.height=16;b.append(c);b.dataset.icon=item;}
    else b.textContent='▦';
    b.onclick=()=>{creativeCategory=id;filterCreative();};tabs.append(b);
  }
  const inv=ui.inventory.querySelector('.inventory-window');
  const hover=e=>{const node=e.target.closest('[data-item-name]');if(node&&node!==e.relatedTarget?.closest?.('[data-item-name]')&&mode!=='creative'&&e.pointerType!=='touch')showItemTip(node);};
  inv.addEventListener('pointerover',hover);
  inv.addEventListener('pointerout',e=>{const a=e.target.closest('[data-item-name]');if(a&&a!==e.relatedTarget?.closest?.('[data-item-name]'))hideItemTip();});
  inv.addEventListener('pointerdown',hideItemTip,true);
  document.addEventListener('pointermove',moveCreativeCursor,{passive:true});
  window.addEventListener('blur',clearCreativeCursor);
  creativeSearch.addEventListener('input',filterCreative);
  ui.inventoryItems.addEventListener('scroll',hideItemTip,{passive:true});
  ui.inventory.querySelector('.inventory-window').addEventListener('scroll',hideItemTip,{passive:true});
  window.addEventListener('resize',hideItemTip);
}
function iconButton(id,cl,fn,label=describeItem(id)){
  const button=document.createElement('button');button.type='button';button.className=cl;
  button.dataset.itemName=describeItem(id);
  button.setAttribute('aria-label',label);
  button.append(makeUiIcon(id));
  button.addEventListener('pointerenter',()=>showItemTip(button));
  button.addEventListener('pointerleave',hideItemTip);
  button.addEventListener('focus',()=>showItemTip(button));
  button.addEventListener('blur',hideItemTip);
  button.addEventListener('click',fn);
  return button;
}
function paintCreativeBar(){creativePack.paint();}
function filterCreative(){
  hideItemTip();
  const query=creativeSearch.value.trim().toLowerCase();
  for(const b of document.querySelectorAll('[data-creative-category]'))b.setAttribute('aria-pressed',String(b.dataset.creativeCategory===creativeCategory));
  for(const item of ui.inventoryItems.children){
    item.hidden=(creativeCategory!=='all'&&item.dataset.category!==creativeCategory)||Boolean(query&&!item.dataset.blockId.includes(query)&&!item.dataset.itemName.toLowerCase().includes(query));
  }
}
function makeInventory(){
  ui.inventoryItems.replaceChildren();
  for(const id of new Set([...BLOCK_BY_ID.keys(),...ICON_TILES])){
    if(BLOCK_BY_ID.get(id)?.internal||BLOCK_BY_ID.get(id)?.legacyWindow)continue;
    const button=iconButton(id,'inventory-item',e=>carryCreative(id,e));
    button.dataset.blockId=id;button.dataset.category=catalogCategory(id);ui.inventoryItems.append(button);
  }
  for(const b of document.querySelectorAll('#creative-categories [data-icon]'))drawItemIcon(b.firstChild,b.dataset.icon);
  updateInventoryItems();
}
function updateInventoryItems(){
  for(const item of ui.inventoryItems.children)item.classList.toggle('assigned',hotbarBlocks.includes(item.dataset.blockId));
}
function assignInventoryBlock(id){
  if(mode!=='creative'||!creativePack.assign(selectedSlot,id))return;
  emptyHand=false;handButton.textContent='Hand: Hotbar';updateSelectedName();
}
function loadHotbar(){
  let saved=null;try{saved=JSON.parse(gameStorage.getItem(hotbarKey()));}catch{}
  creativePack.restore(saved,DEFAULT_HOTBAR);
}
function pickTargetBlock(){
  if(!started||!playing||debugFlight||!ui.inventory.hidden||!ui.pause.hidden||gameChat?.isOpen||worldMap?.isOpen)return;
  const target=aimedBlock();
  const type=target&&(target.type??getBlock(target.x,target.y,target.z)?.type);
  if(!type)return;
  const id=inventoryBlock(type),block=BLOCK_BY_ID.get(id);
  if(!block||block.internal||!isKnownItem(id))return;
  if(mode==='creative'){
    const slot=hotbarBlocks.indexOf(id);
    if(slot<0){assignInventoryBlock(id);return;}
    emptyHand=false;handButton.textContent='Hand: Hotbar';selectBlock(slot);return;
  }
  if(survival.slots[selectedSlot]?.id!==id){
    const from=survival.slots.findIndex(stack=>stack?.id===id);
    if(from<0){showToast('No '+describeItem(id)+' in your bag');return;}
    if(!survival.moveStack({kind:'pack',index:from},{kind:'pack',index:selectedSlot},false,2)){
      showToast('Could not move this block');return;
    }
  }
  emptyHand=false;handButton.textContent='Hand: Hotbar';stopMining();updateSelectedName();
}
function selectBlock(index) {
  const next=(index + hotbarBlocks.length) % hotbarBlocks.length;
  if(next!==selectedSlot){traversal.rope=null;cancelThrow();cancelWeaponUse();cancelBuildLine();}
  selectedSlot=next;
  [...ui.slots.children].forEach((slot, slotIndex) => slot.classList.toggle('selected', slotIndex === selectedSlot));
  ui.inventorySlot.textContent = String(selectedSlot + 1);
  if(mode==='creative'&&!ui.inventory.hidden)paintCreativeBar();
  updateSelectedName();
}

function updateSelectedName() {
  paintArmor();
  paintFood();
  const held=emptyHand?null:selectedItem();
  if(mode==='survival'&&!emptyHand&&gearWornOut(survival.slots[selectedSlot])){ui.selectedName.textContent=describeItem(held)+' / 0% / Repair Bench';return;}
  if(held===HOOK_ITEM){ui.selectedName.textContent=describeItem(held)+' / Hold '+(touch?.enabled?'Place':'right mouse')+' to reel';return;}
  if(launcher(held)||held==='shield'){ui.selectedName.textContent=describeItem(held)+' / Hold '+(touch?.enabled?'Place':'right mouse')+(held==='trident'&&!touch?.enabled?' / Shift + right mouse to block':'');return;}
  if(meleeGuardWeapon(held)){ui.selectedName.textContent=describeItem(held)+' / '+(touch?.enabled?'Place':'Right mouse')+' to block';return;}
  if(held===RIG_SELECTOR){ui.selectedName.textContent='Vehicle Selector / Use on a docked Core';return;}
  if(['bucket','water_bucket','lava_bucket'].includes(held)){
    ui.selectedName.textContent=describeItem(held)+' / '+(touch?.enabled?'Place to ':'Right-click to ')+(held==='bucket'?'collect water or lava':held==='lava_bucket'?'pour lava':'pour water');return;
  }
  if(held==='wooden_hoe'||held==='berry_seed'){
    const verb=held==='wooden_hoe'?'till':'plant';
    ui.selectedName.textContent=describeItem(held)+' / '+(touch?.enabled?'Place to ':'Right-click to ')+verb;return;
  }
  ui.selectedName.textContent=held==='wildberry'?(touch?.enabled?'Wildberries / Place to eat':'Wildberries / Right-click to eat'):held?describeItem(held):'Empty Hand';
}

const stationBag=()=>platformStation?.bag??survival;
const cargoSource=()=>emptyHand?null:selectedItem();
const cargoLoad=document.querySelector('#platform-cargo-load'),cargoStatus=document.querySelector('#platform-cargo-status');
cargoLoad.onclick=()=>{
  const id=cargoSource();
  if(!platformStation||!id||!isKnownItem(id))return;
  const amount=Math.min(16,stackLimit(id)),left=platformStation.bag.add(id,amount);
  cargoStatus.textContent=left===amount?'Cargo pack full.':'Added '+(amount-left)+' '+describeItem(id)+' to cargo pack.';
  if(chestSelection)chestMenu.paint();else if(furnaceSelection)paintFurnace();
};
function paintFurnace(){if(furnaceSelection)furnaceMenu?.paint();}
function bindFurnace(){
  furnaceMenu=bindFurnaceMenu(furnacePanel,{furnaces,bank:()=>platformStation?.forge??furnaces,bag:stationBag,station:()=>furnaceSelection,drawIcon:drawItemIcon,makeIcon:makeUiIcon,describeItem,toolLife,onDrop:throwFromMenu,parallel:()=>skill('parallel'),utility:skill});
}

function stackIntoAimedChest(){
  if(mode!=='survival'||!started||!playing||debugFlight||!ui.inventory.hidden||!ui.pause.hidden)return;
  const hit=castBlockRay();
  if(!hit||!isChest(world.getMeshType(hit.x,hit.y,hit.z)))return;
  const {x,y,z}=hit,members=chestMembers(x,y,z,world.getMeshType);
  const above=getBlock(x,y+1,z);
  if(members.length===1&&solidBlock(above)&&!isChest(above?.type)){showToast('Clear the block above the chest first');return;}
  if(roomWorld&&!roomWorld.isHost){
    beginGuestQuickChest(hit);return;
  }
  const {moved,error}=survival.quickStackChest(members.map(p=>p.join(',')));
  showToast(moved?'Stored '+moved+' matching items':error==='storage'?'Could not save the transfer':error==='full'?'No room for matching items':'No matching items in the pack');
  if(moved)foley.play('place','oak_planks',.35);
}
function liveChestStockAnchor(){
  const p=chestStockAnchor;
  if(!p||!started||mode!=='survival'||roomWorld||platformStation||!chestSelection||ui.inventory.hidden||!world.loaded(p.x,p.z)||
      !isChest(world.getMeshType(p.x,p.y,p.z)))return null;
  const keys=chestMembers(p.x,p.y,p.z,world.getMeshType).map(q=>q.join(','));
  const selection=Array.isArray(chestSelection)?chestSelection:[chestSelection];
  return keys.length===selection.length&&keys.every(key=>selection.includes(key))?{...p,keys}:null;
}
function bindChest(){
  chestMenu=bindChestMenu(chestPanel,{bag:stationBag,station:()=>chestSelection,drawIcon:drawItemIcon,makeIcon:makeUiIcon,describeItem,toolLife,onDrop:throwFromMenu,
    stockpile:{
      read(){const p=liveChestStockAnchor();if(!p)return null;
        return npcStockpiles.find(q=>p.keys.includes(npcCellKey(q)))??{filter:'off',priority:'normal'};},
      write(filter,priority,name){const p=liveChestStockAnchor();return !!p&&setChestStockpile(p,filter,priority,name);},
      area:beginChestArea,
      choices(){return stockItemChoices(liveChestStockAnchor()?.keys);},
      thai:portalThai,
    }});
}
const pocketTabs=ui.inventory.querySelector('#pocket-tabs');
function selectPocket(view){
  ui.inventory.dataset.pocket=view;
  for(const b of pocketTabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.pocket===view));
}
pocketTabs.addEventListener('click',event=>{
  const b=event.target.closest('button[data-pocket]');
  if(!b||b.hidden)return;
  selectPocket(b.dataset.pocket);
});
function openInventory(size=2,forge=null,chest=null,table=null,vessel=null,chestCells=null) {
  if (debugFlight || !started || !ui.inventory.hidden) return;
  if(chest&&roomWorld?.isHost&&!chestViewers.open(Array.isArray(chest)?chest:[chest],roomWorld.member,true)){
    showToast('Someone is already using this chest.');return;
  }
  cancelThrow();flightTap.reset();pressed.clear();
  playing = false;
  ui.pause.hidden = true;

  ui.inventory.hidden = false;
  ui.inventorySlot.textContent = String(selectedSlot + 1);
  platformStation=vessel;
  const craftMode=mode==='survival'||!!vessel;
  document.querySelector('#platform-cargo').hidden=!vessel||mode==='survival';
  cargoStatus.textContent='';
  const supply=cargoSource();
  cargoLoad.disabled=!supply;
  cargoLoad.textContent=supply?'Copy '+describeItem(supply)+' to cargo pack':'Select a hotbar item first';
  fieldControls.hidden=!!vessel||!craftMode;
  fieldControls.querySelector('[data-storage-open]').hidden=!craftMode||!!roomWorld;
  fieldControls.querySelector('[data-lock-mode]').hidden=!craftMode;
  packLockMode=false;lockToggle.setAttribute('aria-pressed','false');storageSearch.close();
  furnaceSelection=craftMode?forge:null;chestSelection=craftMode?chest:null;tableSelection=craftMode&&size===3?table:null;
  chestStockAnchor=chestSelection&&chestCells?.length&&!vessel?{x:chestCells[0][0],y:chestCells[0][1],z:chestCells[0][2]}:null;
  furnacePanel.hidden=!furnaceSelection;chestPanel.hidden=!chestSelection;
  pocketTabs.hidden=!craftMode||!touch?.enabled||!!furnaceSelection||!!chestSelection;
  pocketTabs.querySelector('[data-pocket="craft"]').hidden=!craftMode;
  pocketTabs.querySelector('[data-pocket="tools"]').hidden=fieldControls.hidden;
  selectPocket(craftMode&&size===3&&!pocketTabs.hidden?'craft':'pack');
  for(const el of ui.inventory.querySelectorAll('.inventory-summary,#creative-catalog'))el.hidden=craftMode;
  ui.inventory.classList.toggle('creative-open',!craftMode);
  if(!craftMode){if(!ui.inventoryItems.firstChild)makeInventory();creativePack.setView('catalog');creativeCategory='all';creativeSearch.value='';filterCreative();paintCreativeBar();}
  survivalPanel.hidden=!craftMode||!!furnaceSelection||!!chestSelection;
  document.querySelector('#inventory-title').textContent=chestSelection?(Array.isArray(chestSelection)&&chestSelection.length>1?'Storage Cabinet':'Storage Chest'):furnaceSelection?'Furnace':craftMode?(size===3?'Crafting Table':'Inventory'):'Creative Inventory';
  ui.inventory.querySelector('.panel-eyebrow').textContent=vessel?'WILDGRID / VEHICLE CARGO':craftMode?'WILDGRID / SURVIVAL':'WILDGRID / CREATIVE';
  if(chestSelection){if(chestCells){startChestLids(chestCells,vessel);chestMenuSound=true;}chestMenu.reset();chestMenu.paint();ui.closeInventory.focus({preventScroll:true});}
  else if(furnaceSelection){paintFurnace();ui.closeInventory.focus({preventScroll:true});}
  else if(craftMode)stationBag().mount(survivalPanel,size===3?3:2,{pocket:!!touch?.enabled});
  paintPinnedRecipe();
  if (pointerLocked) document.exitPointerLock();
}

function closeInventory(resume = false) {
  if (ui.inventory.hidden) return;
  chestMenu?.closeSettings();
  ui.inventory.hidden = true;
  clearChestTransferBadges();
  if(chestSelection&&roomWorld?.isHost)chestViewers.close(roomWorld.member);
  stopChestLids();closeGuestStation();storageSearch.close();packLockMode=false;
  hideItemTip();clearCreativeCursor();
  pressed.clear();
  if(mode==='survival'){
    if(!survival.stowHeld()&&resume)showToast('Pack full / Cursor stack kept for next time.');
    if(!survivalPanel.hidden){
      survival.returnInputs(undefined,true);
      if(resume&&survival.getGrid()?.some(Boolean))showToast('Pack full / Remaining ingredients are still in the crafting grid');
    }
    survival.save();survival.unmount();furnaces.save();
  }
  if(platformStation){const bag=platformStation.bag;bag.stowHeld();if(!survivalPanel.hidden)bag.returnInputs(undefined,true);bag.unmount();bag.save();}platformStation=null;document.querySelector('#platform-cargo').hidden=true;
  furnaceMenu?.reset();chestStockAnchor=null;furnaceSelection=chestSelection=tableSelection=null;furnacePanel.hidden=chestPanel.hidden=true;
  chestMenu?.reset();
  paintPinnedRecipe();
  if (resume && started) {
    ui.pause.hidden = true;
    playing = true;
    requestPointer();
  }
}

function compileShader(type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'WebGL shader failed to compile');
  }
  return shader;
}

function createProgram(vertexSource, fragmentSource) {
  [vertexSource,fragmentSource]=legacyPair(gl,vertexSource,fragmentSource);
  const program = gl.createProgram(), shaders = [];
  try {
    shaders.push(compileShader(gl.VERTEX_SHADER, vertexSource));
    shaders.push(compileShader(gl.FRAGMENT_SHADER, fragmentSource));
    for(const shader of shaders)gl.attachShader(program,shader);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL program failed to link');
    for(const shader of shaders)gl.detachShader(program,shader);
    return program;
  } catch(error) {
    gl.deleteProgram(program);throw error;
  } finally {
    for(const shader of shaders)gl.deleteShader(shader);
  }
}
function initPrograms() {
  const oceanFieldGLSL = `
    // XY is the horizontal orbit, Z the elevation. The derivative gives the surface normal.
    void oceanWave(vec2 p,float t,vec2 cycles,float speed,float amp,inout vec3 move,inout vec2 slope){
      vec2 k=cycles*(6.2831853/4096.);
      float phase=dot(p,k)-speed*t;
      float crest=amp*sin(phase),side=amp*cos(phase);
      move+=vec3(.46*normalize(k)*side,crest);
      slope-=k*side;
    }
    vec3 oceanField(vec2 p,float seconds,out vec2 slope){
      float t=mod(seconds,6283.1853);
      vec3 move=vec3(0.);
      slope=vec2(0.);
      oceanWave(p,t,vec2(193.,126.),1.86,.142,move,slope);
      oceanWave(p,t,vec2(-103.,326.),2.27,.083,move,slope);
      oceanWave(p,t,vec2(461.,-108.),2.67,.047,move,slope);
      oceanWave(p,t,vec2(317.,592.),3.18,.024,move,slope);
      slope*=uOceanStrength;
      return move*uOceanStrength;
    }
`;

  const cloudField=terrainCloudField=makeCloudField(gl);
  const voxelVertex = `
    invariant gl_Position;
    uniform mediump float uLiquid,uWaterLodEdge,uOceanStrength;
    ${oceanFieldGLSL}
    attribute vec3 aPosition;
    attribute vec2 aUv;
    attribute vec3 aTint;
    attribute float aShade;
    attribute float aFace;
    uniform vec3 uSunDirection;
    uniform float uWindMotion;uniform vec2 uKelpOrigin;uniform float uKelpTime;
    ${foliageWindGLSL}
    uniform mat4 uLightMatrix;
    varying float vSun,vBlockLight,vCave; varying vec3 vWitch;
    varying vec4 vLight;
    uniform mat4 uProjection;
    uniform mat4 uView;
    uniform vec2 uChunk;
    uniform vec3 uEye;
    uniform mediump float uSubmerged;
    varying vec2 vUv;
    varying vec4 vTint;
    varying float vShade;
    varying float vDistance;
    varying vec3 vLocalWorld;varying float vTorchFace;
    void main() {
      vec4 world=vec4(aPosition+vec3(uChunk.x,0.0,uChunk.y),1.0);
      if(aTint.x<0.0||aTint.y<0.0)
        world.xz+=wgLeafSway(world.xyz)*(aTint.y<0.0?1.55:1.0)*uWindMotion;
      bool kelp=aFace<0.0;
      float packedFace=kelp?-aFace-1.0:aFace;
      if(kelp){
        vec2 root=(floor(world.xz)+uKelpOrigin)*(6.2831853/4096.0);
        float phase=dot(root,vec2(79.0,53.0))-world.y*.23;
        float a=sin(phase+uKelpTime*1.52),b=sin(phase*2.0-uKelpTime*1.10+world.y*.31);
        world.xz+=aShade*vec2(a*.24+b*.06,a*.10-b*.15);
      }
      vec3 waveData=vec3(0.);
      if(uLiquid>.5&&mod(packedFace,8.0)==4.0&&aTint.y>.9){
        float dist=length(world.xz-uEye.xz);
        float endRange=uWaterLodEdge>0.?min(86.,uWaterLodEdge):48.;
        float mask=(1.-smoothstep(.35*endRange,.95*endRange,dist))
                   *(1.-smoothstep(.67,1.,aShade))
                   *(1.-smoothstep(.01,.25,length(aTint.xz-.5)))
                   *smoothstep(.04,.35,length(world.xyz-uEye));
        vec2 tilt;
        vec3 orbit=oceanField(world.xz+uKelpOrigin,uKelpTime,tilt)*mask;
        world.xyz+=orbit.xzy;
        waveData=vec3(tilt*mask,orbit.z);
      }
      vec4 viewPosition=uView*world;
      float face=mod(packedFace,8.0);vLocalWorld=world.xyz;vTorchFace=face+8.0*floor(packedFace/524288.0)+(kelp?128.0:0.0);
      vec3 normal=face<.5?vec3(1,0,0):face<1.5?vec3(-1,0,0):
                  face<2.5?vec3(0,0,1):face<3.5?vec3(0,0,-1):
                  face<4.5?vec3(0,1,0):vec3(0,-1,0);
      vBlockLight=mod(floor(packedFace/8.0),16.0)/13.0;
      vCave=1.0-mod(floor(packedFace/128.0),16.0)/15.0;
      float strange=floor(packedFace/2048.0);vWitch=vec3(mod(strange,8.0)/7.0,mod(floor(strange/8.0),8.0)/7.0,mod(floor(strange/64.0),4.0)/3.0);
      // Water has no emissive block tint. Reuse that varying for the two slopes and height.
      if(uLiquid>.5)vWitch=waveData;
      vLight=uLightMatrix*world;vSun=max(0.0,dot(normal,uSunDirection));
      gl_Position = uProjection * viewPosition;
      vUv = aUv;
      // Store corner occlusion in spare shade magnitude, preserving the ice sign.
      float ao=floor(abs(aShade)*.25);
      vTint=vec4(aTint.x,abs(aTint.y),aTint.z,ao);
      vShade=kelp?.90:sign(aShade)*(abs(aShade)-4.*ao);
      vec3 distanceToEye=world.xyz-uEye;
      vDistance=uSubmerged>.5?length(distanceToEye):length(distanceToEye.xz)+.012*abs(distanceToEye.y);
    }
  `;
  const rigMediumShader = "    uniform sampler2D uRigAirMask;\n    uniform vec4 uRigAirOrigin; uniform mat3 uRigAirAxes;\n    uniform vec3 uRigAirMin,uRigAirSize;\n    uniform float uRigAirRows;\n    bool inRigAir(vec3 world,bool kelp){\n      if(uRigAirOrigin.w<.5)return false;\n      vec3 d=world-uRigAirOrigin.xyz;\n      vec3 p=d*uRigAirAxes+vec3(.5,0.0,.5);\n      vec3 c=floor(p)-uRigAirMin;\n      if(any(lessThan(c,vec3(0.0)))||any(greaterThanEqual(c,uRigAirSize)))return false;\n      float i=c.x+uRigAirSize.x*(c.y+uRigAirSize.y*c.z);\n      float m=floor(texture2D(uRigAirMask,vec2((mod(i,128.0)+.5)/128.0,(floor(i/128.0)+.5)/uRigAirRows)).r*255.0+.5);\n      if(kelp&&m>.5)return true;\n      if(m>254.0)return true;\n      vec3 f=fract(p);\n      return (m==1.0&&f.x<=.563)||(m==2.0&&f.x>=.437)||(m==3.0&&f.z<=.563)||(m==4.0&&f.z>=.437);\n    }\n";
  const terrainSampling=terrainFilter?`
    uniform sampler2D uTerrainMips;
    uniform vec2 uTileGrid;
    vec4 tileMip(vec2 cell,vec2 local,float level){
      float size=exp2(4.-level);
      vec2 texel=floor(local*size)+.5;
      return texture2D(uTerrainMips,(cell+vec2(16.-2.*size+texel.x,16.-texel.y)/16.)/uTileGrid);
    }
    float terrainLod(){
      vec2 uv=vUv*uTileGrid;
      vec2 dx=dFdx(uv)*16.,dy=dFdy(uv)*16.;
      return clamp(.5*log2(max(1.,max(dot(dx,dx),dot(dy,dy)))),0.,4.);
    }
    vec4 terrainSample(float lod){
      vec2 uv=vUv*uTileGrid;
      vec4 base=texture2D(uAtlas,vUv);
      if(lod<=0.)return base;
      vec2 cell=floor(uv),local=vec2(fract(uv.x),1.-fract(uv.y));
      local=clamp(local,vec2(0.),vec2(.99999));
      float lo=floor(lod);
      vec4 next=tileMip(cell,local,min(lo+1.,4.));
      if(next.a<.42)return base;
      vec4 prev=lo<1.?base:tileMip(cell,local,lo);
      return mix(prev,next,fract(lod));
    }
  `:`float terrainLod(){return 0.;} vec4 terrainSample(float lod){return texture2D(uAtlas,vUv);}`;
  const voxelFragment = `
    ${shadowShaderPrefix(gl)}
    precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float;
    uniform sampler2D uAtlas,uWaterScene,uPilotGlow;
    uniform vec4 uShadowVeil,uPortalClip;
    uniform vec3 uFogColor,uDayTint,uWaterZenith,uReflectionEye,uCloudEye,uWaterSun;
    uniform vec2 uFrameSize;
    uniform float uMirrorClip,uMirrorY,uPlanar,uClouds,uWaterReflections;
    ${cloudShader}
    uniform float uDayDirect,uAnimTime,uSmoothLighting;
    uniform mediump float uLiquid,uWaterLodEdge,uOceanStrength;
    ${oceanFieldGLSL}
    ${rigMediumShader}
    uniform mediump float uSubmerged;
    uniform vec2 uWaveOrigin;uniform float uDetailFade; uniform vec2 uSeaOptics;
    ${chunkFadeShader}
    ${waterNormalShader}
    ${waterSurfaceShader}
    ${lavaSurfaceShader}
    ${underwaterFogShader}
    ${caveBlackoutShader}
    uniform vec2 uFogRange;uniform float uBrightness;
    ${foliageColorGLSL}
    ${snowSurfaceGLSL}
    uniform vec3 uSnowSkin;
    uniform vec4 uMovingTorches[3];
    ${shadowUniforms}
    varying float vSun,vBlockLight,vCave; varying vec3 vWitch;
    varying vec2 vUv;
    varying vec4 vTint;
    varying float vShade;
    varying float vDistance;
    varying vec3 vLocalWorld;varying float vTorchFace;
    float groundVeil(vec3 pos,float top){
      if(uShadowVeil.w<=0.0||top<.5)return 0.0;
      vec3 d=pos-uShadowVeil.xyz;
      // Shade the actual up-facing surfaces, including the next step up or down,
      // instead of drawing a floating plane that can fall behind the feet.
      float height=smoothstep(-2.3,-1.25,d.y)*(1.0-smoothstep(.94,1.24,d.y));
      float ring=1.0-smoothstep(.85,2.35,length(d.xz));
      return ring*height*uShadowVeil.w*.94;
    }
    ${terrainSampling}
    ${cityWearGLSL}
    void main() {
      float blockLod=terrainLod();
      float lavaFootprint=0.;
      #ifdef WG_RECEIVER_PLANE
      // Derivatives must be evaluated before material/clip branches at silhouettes.
      lavaFootprint=max(length(dFdx(vLocalWorld)),length(dFdy(vLocalWorld)));
      #endif
      if(dot(vec4(vLocalWorld,1.),uPortalClip)<0.)discard;
      if(uMirrorClip>.5&&vLocalWorld.y<uMirrorY+.012)discard;
      if(uDetailFade<1.0&&wgChunkMask(gl_FragCoord.xy)>=uDetailFade)discard;
      float wetView=uSubmerged;vec3 viewFog=uFogColor;vec2 viewRange=uFogRange;
      float wetDistance=vDistance;
      if(uLiquid>.5){
        if(inRigAir(vLocalWorld,false))discard;
        // A fully fogged water surface must not silhouette the chunk mesh over the background.
        if(wetView>.5&&wetDistance>=viewRange.y)discard;
        // Classify by the middle of the face ID band, not its rounded edge.
        float top=1.0-step(.49,abs(vTorchFace-4.0));
        float heightAbove=uReflectionEye.y-vLocalWorld.y;
        vec2 waterOffset=abs(vLocalWorld.xz-uReflectionEye.xz);
        // Finish blending inside the nearest chunk edge, including diagonal views.
        float radius=length(waterOffset);
        float lodSea=0.0;
        if(uWaterLodEdge>0.0&&top>.5){
          vec2 coast=(vLocalWorld.xz+uWaveOrigin)*(6.2831853/4096.0);
          float drift=sin(dot(coast,vec2(83.,-52.)))+.5*sin(dot(coast,vec2(49.,117.)));
          lodSea=smoothstep(.23,.96,radius/uWaterLodEdge+.025*drift);
        }
        // Blend toward the open-water LOD material.
        float aerial=wetView>.5?0.0:max(wgWaterAerial(heightAbove),lodSea);
        float waterDistance=mix(vDistance,radius+.012*abs(heightAbove),aerial);
        vec2 flow=(vTint.rb*2.0-1.0)*(1.0-aerial);
        vec2 worldWater=vLocalWorld.xz+uWaveOrigin;
        vec3 ray=normalize(vLocalWorld-uReflectionEye+vec3(.0001,0.,0.));
        float detail=step(1.5,uWaterReflections);
        vec2 slope=wgWaterSlope(worldWater,uAnimTime,flow,waterDistance,abs(ray.y),detail);
        float surfaceDetail=top*(1.0-aerial)*(1.0-smoothstep(16.0,66.0,waterDistance));
        if(surfaceDetail>.002){
          vec2 p=worldWater*(6.2831853/4096.0);
          float t=mod(uAnimTime,6283.1853);
          // Warp the short ripples by two larger, crossing sets of swells.
          vec2 bend=sin(vec2(dot(p,vec2(439.,-371.)),dot(p,vec2(211.,557.)))+vec2(.63,-.51)*t);
          vec2 chop=sin(vec2(dot(p,vec2(1121.,641.)),dot(p,vec2(-789.,1289.)))+bend.yx+vec2(-1.27,1.13)*t);
          vec2 drift=1.75*bend+.88*chop;
          vec4 waves=cos(vec4(dot(p,vec2(869.,1573.))+drift.x-t*1.24,
                              dot(p,vec2(-1649.,763.))+drift.y+t*1.57,
                              dot(p,vec2(2631.,-3017.))+dot(drift,vec2(1.3,.8))-t*2.13,
                              dot(p,vec2(3921.,1814.))+dot(drift,vec2(-.8,1.1))+t*2.49));
          float fine=(1.0-smoothstep(7.0,36.0,waterDistance))*smoothstep(.025,.19,abs(ray.y));
          slope*=1.0-.62*surfaceDetail;
          slope+=surfaceDetail*(vec2(.037,.067)*waves.x+vec2(-.062,.029)*waves.y
                               +fine*(vec2(.039,-.045)*waves.z+vec2(.044,.021)*waves.w));
        }
        slope+=vWitch.xy;
        slope*=mix(1.0,.66,wetView);
        vec3 normal=normalize(vec3(slope.x,1.0,slope.y));
        float blackout=wgCaveBlackout(vLocalWorld);
        if(wetView>.5){
          // Light transmitted through the real water mesh, not a second screen mode.
          if(top<.5)discard;
          float fog=wgMarineExtinction(wetDistance,viewRange.y);
          float above=clamp(dot(ray,normal),0.0,1.0);
          float lensDepth=max(0.0,uSeaOptics.x-uReflectionEye.y);
          float daylight=wgMarineDaylight(lensDepth)*uSeaOptics.y;
          float detailFade=(1.0-smoothstep(5.0,34.0,wetDistance))*smoothstep(.08,.48,above);
          float rip=wgWaterRipple(worldWater,uAnimTime)*detailFade;
          vec3 softSun=normalize(vec3(uWaterSun.x*.43,.72,uWaterSun.z*.43)+vec3(.001,0.,0.));
          float bright=pow(max(0.0,dot(ray,softSun)),4.0);
          float skylight=.17+.41*bright+.13*above;
          vec3 transmitted=max(vec3(.075,.185,.286),uWaterZenith*vec3(.56,.70,.80));
          vec3 underside=viewFog+daylight*(transmitted*(skylight+.25*rip)+vec3(.08,.21,.33)*(.20+.20*rip));
          // Snell window: beyond the critical angle the surface reflects the water below.
          vec3 skyRay=refract(ray,-normal,1.333);
          float windowLight=smoothstep(.633,.699,above);
          vec3 skyThrough=mix(viewFog,uWaterZenith,clamp(skyRay.y,0.,1.));
          if(windowLight>.01&&daylight>.01){
            vec3 outside=wgWaterSky(skyRay,vLocalWorld,uReflectionEye,uFogColor,uWaterZenith,uCloudEye,
              uWaterSun,uDayDirect,uClouds,1.0,wetDistance);
            float sunDisc=pow(max(0.,dot(skyRay,uWaterSun)),180.);
            skyThrough=mix(skyThrough,outside,.90)+vec3(.95,.88,.65)*sunDisc;
          }
          vec3 inner=viewFog*(.51+.25*above)+daylight*vec3(.008,.035,.052);
          underside=mix(inner,mix(underside,skyThrough,.92*daylight),windowLight);
          float alpha=(.34+.55*daylight)*mix(.42,1.0,smoothstep(0.0,.65,above))*(1.0-fog);
          alpha=mix(.91*(1.-fog),alpha,windowLight);
          gl_FragColor=vec4(mix(underside,viewFog,fog*.64)*(1.0-blackout),mix(alpha,1.0,blackout));
          return;
        }
        float incidence=max(.025,dot(-ray,normal));
        float fresnel=wgWaterFresnel(incidence);
        vec3 rr=reflect(ray,normal),sky=vec3(0.0);
        if(uWaterReflections>.5&&top>.5){
          sky=wgWaterSky(rr,vLocalWorld,uReflectionEye,viewFog,uWaterZenith,uCloudEye,
            uWaterSun,uDayDirect,uClouds,detail,waterDistance);
          if(uPlanar>.5){
            vec2 uv=gl_FragCoord.xy/uFrameSize+normal.xz*.026;
            vec2 edge=min(uv,1.0-uv);
            float plane=.69*smoothstep(0.0,.07,min(edge.x,edge.y))*
              (1.0-smoothstep(.10,.32,abs(vLocalWorld.y-vWitch.z-uMirrorY)))*(1.0-smoothstep(24.0,63.0,waterDistance))*(1.0-aerial);
            if(plane>.001)sky=mix(sky,texture2D(uWaterScene,clamp(uv,.001,.999)).rgb,plane);
          }
        }
        float shallow=top*clamp(vShade,0.0,1.0)*(1.0-aerial);
        vec3 color=wgWaterMaterial(sky,rr,uWaterSun,normal,uDayDirect,uWaterReflections,fresnel,shallow,top,waterDistance);

        // The shallow shelf keeps its seabed, but carries a visible surface layer
        // even when scene reflections are off. Fade it before the LOD handoff.
        if(surfaceDetail>.002){
          float grazing=1.0-smoothstep(.04,.81,incidence);
          float shelf=smoothstep(.52,1.0,shallow);
          vec3 blue=mix(vec3(.01,.115,.33),vec3(.018,.31,.73),shelf);
          blue+=vec3(.016,.13,.19)*grazing;
          color=mix(color,blue*(.16+.84*uDayDirect),(.63+.21*shelf)*(.55+.45*uDayDirect)*surfaceDetail);
          color+=vec3(.015,.085,.098)*max(0.,vWitch.z)*uDayDirect;
          float skyLight=pow(1.0-min(incidence,1.0),3.0);
          float glint=pow(max(0.0,dot(rr,uWaterSun)),94.0);
          color+=surfaceDetail*uDayDirect*(vec3(.145,.275,.355)*skyLight+vec3(.72,.74,.69)*glint);
        }
        if(top<.5&&vTint.g<.9){
          float across=mix(worldWater.x,worldWater.y,1.0-step(1.5,vTorchFace));
          color+=vec3(.011,.028,.045)*(.5+.5*sin(across*10.0+sin(across*3.0)+vLocalWorld.y*2.0+uAnimTime*4.0));
        }
        float haze=wgWaterHaze(waterDistance,viewRange);
        float alpha=top>.5?mix(wgWaterOpacity(clamp(vShade,0.0,1.0),abs(ray.y),fresnel),1.0,aerial):.72;
        alpha+=surfaceDetail*(1.0-alpha)*(.11+.52*fresnel);
        color*=1.0-groundVeil(vLocalWorld,top);
        gl_FragColor=vec4(mix(color,viewFog,haze)*(1.0-blackout),mix(mix(alpha,1.0,haze),1.0,blackout));
        return;
      }
      if(vTorchFace>=128.0&&inRigAir(vLocalWorld,true))discard;
      if(vShade>1.5){
        vec3 world=vLocalWorld+vec3(uWaveOrigin.x,0.,uWaveOrigin.y);
        vec3 molten=wgMoltenFiltered(world,mod(vTorchFace,8.),uAnimTime,vDistance,vTint.z,lavaFootprint);
        float fog=wetView>.5?wgMarineExtinction(wetDistance,viewRange.y):smoothstep(viewRange.x,viewRange.y,vDistance);
        gl_FragColor=vec4(mix(molten,wetView>.5?viewFog:mix(viewFog,vec3(.045,.060,.085),vCave),fog),1.0);
        return;
      }
      vec4 texel=terrainSample(blockLod);
      if(vTint.y>2.){if(wgChunkMask(gl_FragCoord.xy)>=texel.a)discard;}
      else if(texel.a<.42)discard;
      float shade=abs(vShade);
      vec3 albedo=vShade<0.0?mix(vec3(.46,.63,.73),texel.rgb,.37):texel.rgb;
      // Warm direct light and cool sky fill also run without a shadow atlas.
      float skyLevel=1.-vCave;
      float daylight=vSun*worldSun(mix(.004,.0016,vSun))*skyLevel*skyLevel;
      vec3 sunlit=vec3(.54,.61,.72)*mix(.56,1.,shade)+vec3(.64,.52,.36)*daylight;
      vec3 light=mix(vec3(shade),sunlit,uDayDirect);
      // Concentrate the darkening at contact edges and soften the outer falloff.
      float contact=clamp(vTint.w/3.,0.,1.);
      float ao=1.-uSmoothLighting*(.53*contact+.27*contact*contact);
      float leaf=floor(max(0.,-vTint.x)*.5);
      float cityDirt=step(2.,vTint.x);
      vec3 localTint=vec3(leaf>0.?-vTint.x-2.*leaf:vTint.x-2.*cityDirt,vTint.y>2.?1.:vTint.y,abs(vTint.z));
      vec3 pigment=albedo*localTint;
      if(leaf>0.)pigment=wgSeasonLeaf(pigment,leaf);
      if(cityDirt>.5)pigment=wgCityDirt(pigment,vLocalWorld+vec3(uWaveOrigin.x,0.,uWaveOrigin.y),floor(mod(vTorchFace+.5,8.)),vDistance);
      if(vTint.z<0.&&wetView<.5&&uSnowSkin.x>.015){
        float cap=wgSnowSurface(vLocalWorld,uSnowSkin.x,uSnowSkin.y);
        float edge=uSnowSkin.z<1.?1.:smoothstep(uSnowSkin.z-5.,uSnowSkin.z-1.,vDistance);
        pigment=mix(pigment,wgSnowAlbedo,cap*edge*(leaf>0.?.82:1.));
      }
      vec3 lit=pigment*light;
      float fog = smoothstep(viewRange.x, viewRange.y, vDistance);
      vec3 daytime=lit*uDayTint*ao*mix(.28,1.,smoothstep(0.,.78,skyLevel));

      float face=mod(vTorchFace,8.);
      vec3 normal=face<.5?vec3(1,0,0):face<1.5?vec3(-1,0,0):
        face<2.5?vec3(0,0,1):face<3.5?vec3(0,0,-1):face<4.5?vec3(0,1,0):vec3(0,-1,0);
      ${fractureSurfaceShader}
      float lantern=0.0;
      for(int i=0;i<3;i++){
        if(uMovingTorches[i].w<=0.0)continue;
        vec3 ray=uMovingTorches[i].xyz-vLocalWorld;
        float dist=length(ray);
        float front=smoothstep(-.02,.32,dot(normal,ray));
        float reach=1.0-smoothstep(.25,8.8,dist);
        lantern=max(lantern,reach*front*uMovingTorches[i].w);
      }
      float torchGlow=max(vBlockLight,lantern);
      vec3 flames=pigment*mix(1.,ao,.55)*vec3(1.0,.77,.49)*(.88*torchGlow+.42*torchGlow*torchGlow);

      vec3 skyFog=mix(viewFog,vec3(.045,.060,.085),vCave);
      if(wetView>.5){
        float depth=max(0.0,uSeaOptics.x-vLocalWorld.y);
        float waterLight=wgMarineDaylight(depth)*(.12+.88*uSeaOptics.y);
        vec3 openWaterFill=pigment*uDayTint*vec3(.22,.32,.40)*(1.0-smoothstep(.08,.55,vCave))*shade;
        float caustic=0.0;
        if(depth<22.0&&wetDistance<28.0&&vCave<.48){
          vec2 samplePos=vLocalWorld.xz+uWaveOrigin+uWaterSun.xz*depth*.48;
                    // Project moving folds of light along the sun ray. Integer frequencies
          // keep the pattern continuous when the floating origin wraps.
          vec2 tilt;
          vec3 orbit=oceanField(samplePos,uAnimTime,tilt);
          samplePos+=orbit.xy+tilt*min(depth,9.)*.62;
          vec2 uv=samplePos*(6.2831853/4096.0);
          float t=mod(uAnimTime,6283.1853);
          vec2 warp=sin(vec2(dot(uv,vec2(771.,-534.)),dot(uv,vec2(419.,891.)))+vec2(.73,-.58)*t);
          float a=dot(uv,vec2(1331.,633.))+1.28*warp.y+t*.62;
          float b=dot(uv,vec2(-713.,1511.))+1.13*warp.x-t*.77;
          float c=dot(uv,vec2(1789.,-917.))+.91*(warp.x+warp.y)+t*.39;
          vec3 folds=sin(vec3(a,b,c));
          vec3 lines=abs(folds+.56*folds.yzx-.27*folds.zxy);
          float width=.12+.012*wetDistance+.008*depth;
          vec3 threads=1.0-smoothstep(vec3(.015),vec3(width),lines);
          float net=dot(threads,vec3(.76,.62,.42))*(.72+.26*warp.x);
          caustic=(net-.13)*(1.0-smoothstep(3.0,22.0,depth))
            *(1.0-smoothstep(9.0,28.0,wetDistance))*max(.24,normal.y)*uSeaOptics.y;
        }
        daytime=(daytime*vec3(.81,.92,1.0)+openWaterFill)*waterLight*(1.0+.50*caustic);
      }
      vec4 emission=texture2D(uPilotGlow,vUv);
      vec3 oddGlow=(vec3(.25)+.67*albedo)*vWitch;
      vec3 radiant=max(max(max(daytime,flames),oddGlow),emission.rgb*emission.a*.99);
      vec3 surfaceColor=mix(radiant*uBrightness,brokenTexture,glitch);
      if(wetView>.5)fog=wgMarineExtinction(wetDistance,viewRange.y);
      vec3 color=wetView>.5?underwaterFogColor(surfaceColor,viewFog,fog):mix(surfaceColor,skyFog,fog);
      float dark=max(wgCaveBlackout(vLocalWorld),groundVeil(vLocalWorld,1.0-step(.49,abs(face-4.0))));
      gl_FragColor=vec4(color*(1.0-dark*(1.0-wetView*fog)),1.0);
    }
  `;
  const lineVertex = `
    attribute vec3 aPosition;
    uniform mat4 uProjection;
    uniform mat4 uView;
    void main() { gl_Position = uProjection * uView * vec4(aPosition, 1.0); }
  `;
  const lineFragment = `
    precision mediump float;
    uniform float uOutlineAlpha;
    uniform vec3 uOutlineColor;
    void main() { gl_FragColor = vec4(uOutlineColor, uOutlineAlpha); }
  `;
  voxelProgram = createProgram(voxelVertex, voxelFragment);
  blobShadows=makeBlobShadows(gl,createProgram);
  try{
    terrainDepthProgram=createProgram(voxelVertex,`
      precision ${gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision?'highp':'mediump'} float;
      uniform sampler2D uAtlas;uniform float uDetailFade;
      varying vec2 vUv;
      varying float vShade;
      varying vec3 vLocalWorld;varying float vTorchFace;varying vec4 vTint;
      ${chunkFadeShader}
      ${rigMediumShader}
      void main(){
        if(vTorchFace>=128.0&&inRigAir(vLocalWorld,true))discard;
        if(uDetailFade<1.0&&wgChunkMask(gl_FragCoord.xy)>=uDetailFade)discard;
        if(vShade<=1.5){float a=texture2D(uAtlas,vUv).a;if(vTint.y>2.){if(wgChunkMask(gl_FragCoord.xy)>=a)discard;}else if(a<.42)discard;}
        gl_FragColor=vec4(0.0);
      }`);
    terrainDepthMaxAttribs=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);
    terrainDepthLocations={attributes:['aPosition','aUv','aTint','aShade','aFace'].map(n=>gl.getAttribLocation(terrainDepthProgram,n)),uniforms:Object.fromEntries(['uProjection','uView','uChunk','uDetailFade','uAtlas','uKelpOrigin','uKelpTime','uWindMotion','uLeafWind','uLeafOrigin','uRigAirMask','uRigAirOrigin','uRigAirAxes','uRigAirMin','uRigAirSize','uRigAirRows'].map(n=>[n,gl.getUniformLocation(terrainDepthProgram,n)]))};
  }catch(error){console.warn('Terrain depth unavailable:',error);}

  lineProgram = createProgram(lineVertex, lineFragment);
  buildingPreviewProgram=createProgram(`
    attribute vec3 aPosition;
    uniform mat4 uProjection,uView;
    uniform float uDepthBias;
    void main(){
      vec4 p=uProjection*uView*vec4(aPosition,1.);
      p.z-=uDepthBias*p.w;
      gl_Position=p;
    }`,lineFragment);
  deathLootBeam=makeDeathLootBeam(gl,createProgram);signRenderer=makeSignRenderer(gl,createProgram);
  voxelLocations={attributes:['aPosition','aUv','aTint','aShade','aFace'].map(n=>gl.getAttribLocation(voxelProgram,n)),
    uniforms:Object.fromEntries(['uTerrainMips','uTileGrid','uCloudBase','uCloudField','uProjection','uView','uChunk','uEye','uWaterScene','uFrameSize','uReflectionEye','uWaterZenith','uWaterSun','uCloudEye','uMirrorClip','uMirrorY','uPlanar','uClouds','uWaterReflections','uWaterLodEdge','uOceanStrength','uFogColor','uFogRange','uBrightness','uLiquid','uRigAirMask','uRigAirOrigin','uRigAirAxes','uRigAirMin','uRigAirSize','uRigAirRows','uSubmerged','uSeaOptics','uAnimTime','uWaveOrigin','uKelpTime','uKelpOrigin','uWindMotion','uLeafWind','uLeafOrigin','uSeasonLeaf','uSnowSkin','uDetailFade','uAtlas','uPilotGlow','uSmoothLighting','uDayTint','uDayDirect','uSunDirection','uMovingTorches[0]','uCaveDark','uShadowVeil','uPortalClip'].map(n=>[n,gl.getUniformLocation(voxelProgram,n)]))};
  outlineBuffer = gl.createBuffer();rigSelectionHighlight=makeRigSelectionHighlight(gl,createProgram);rigIssueBuffer=gl.createBuffer();rigIssueDrawKey="";lineGuideBuffer=gl.createBuffer();lineDrawKey='';buildingGuideBuffer=buildingFillBuffer=null;buildingGuideKey='';oreSenseBuffer=gl.createBuffer();oreSenseDrawKey='';routeBuffer=gl.createBuffer();routeDrawKey="";
  waterReflection=makeWaterReflection(gl);
  try{sunShadow=makeSunShadow(gl,createProgram,lookAt,{mobile:touch?.enabled,enabled:lightingEnabled});}catch(error){console.warn('Sun shadows unavailable:',error);}
  try{drawCraftLinks=makeCraftLinksDraw(gl,createProgram);}catch(error){console.warn('Crafting links unavailable:',error);}
  try{drawCavePhenomena=makeCavePhenomena(gl,createProgram);}catch(error){console.warn('Cave effects unavailable:',error);}
  try{drawFarHull=makeFarHullRenderer(gl,createProgram);}catch(error){console.warn('Distant hull renderer unavailable:',error);}
  try{drawSkyWhale=makeSkyWhaleDraw(gl,createProgram);}catch(error){console.warn('Sky whale renderer unavailable:',error);}
  try{drawVoidSwimmer=makeVoidSwimmerDraw(gl,createProgram);}catch(error){console.warn('Void swimmer renderer unavailable:',error);}
  try{drawWallWatcher=makeWatcherDraw(gl,createProgram);}catch(error){console.warn('Watcher renderer unavailable:',error);}
  try{drawGloam=makeStillwatchRenderer(gl,createProgram);}catch(error){console.warn('Stillwatch renderer unavailable:',error);}
  try{terrainVista=makeTerrainVista(gl,createProgram,()=>{vertexBindingsStale=true;},cloudField,vistaWorkerConfig,{fastLOD:glParams.get('lodFast')==='1'});}catch(error){console.warn('Distant terrain unavailable:',error);}
  try{mobArt=makeMobModelRenderer(gl,createProgram,()=>{vertexBindingsStale=true;});watchMobModel(refreshMobArt);}
  catch(error){console.warn('Imported mob art unavailable:',error);}
  try{drawWildlife=makeWildlifeRenderer(gl,createProgram);}catch(error){console.warn('Wildlife renderer unavailable:',error);}
  try{snowCover=makeWeatherSnowCover(gl,createProgram);}catch(error){console.warn('Snow cover unavailable:',error);}
  try{drawPrecipitation=makeWeatherPrecipitation(gl,createProgram);}catch(error){console.warn('Weather particles unavailable:',error);}
  try{drawSurvivalSky=makeSurvivalSky(gl,createProgram,cloudField);}catch(error){console.warn('Dynamic sky unavailable:',error);}
  drawFragments=makeFragmentRenderer(gl,createProgram);
  try{drawWaterDistortion=makeUnderwaterDistortion(gl,createProgram);}catch(error){console.warn("Water distortion unavailable:",error);}
  try{drawSwimMotes=makeSwimMoteRenderer(gl,createProgram);}catch(error){console.warn("Swim particles unavailable:",error);}
  heldRenderer=makeHeldRenderer(gl,createProgram,FACE_LIST,(type,face)=>tileCoordinates(textureForFace(type,face)),
    // Plants share world-atlas tiles; a block ID is not necessarily the tile name.
    tintFor,id=>BLOCK_BY_ID.get(id)?.plant?textureForFace(id,'front'):ICON_TILES.includes(id),
    id=>renderedChestPart(id)??(id===BED_ITEM?bedItemMesh():(isRepairBench(id)||isChest(id)||bedPart(id)||doorPart(id)||hatchInfo(id))?furnitureMesh(id):fixtureItemMesh(id)??pebbleItemMesh(id)),
    tileCoordinates,name=>textureTiles.get(name)?.canvas?.getContext?.('2d')?.getImageData(0,0,16,16).data,
    id=>id===RIG_TIRE_MESH?octagonTireMesh(tileCoordinates):customAssetModels.get(id)?.held,id=>cubeVisualIds.has(id));
}

function textureForFace(blockType, faceName) {
  if(blockType.startsWith('item:'))return blockType;
  const block = BLOCK_BY_ID.get(blockType);
  const part=doorPart(blockType),id=isBed(blockType)?BED_ITEM:stationItem(fixtureItem(blockType));
  if(cubeTextureIds.has(id))return cubeFaceTile(id,faceName==='side'?'front':faceName);
  if (!block) return 'stone';
  if(part&&cubeVisualIds.has(id)&&(faceName==='front'||faceName==='back'))return doorFaceTile(id,part.half)+(faceName==='back'?'_back':'');
  return block.textures[faceName] || block.textures.side || block.textures.all || 'stone';
}

function tintFor(blockType) {
  if(cubeTextureIds.has(stationItem(blockType)))return [1,1,1];
  if (blockType === 'grass') return [0.80, 1.02, 0.62];
  if (blockType === 'oak_leaves') return [0.58, 0.96, 0.58];
  return [1, 1, 1];
}

function tileCoordinates(name) {
  const cached=atlasCoordinates.get(name);if(cached)return cached;
  const index=textureIndex.get(name);
  if(index===undefined)return tileCoordinates('stone');
  const col=index%ATLAS_COLUMNS;
  const row=Math.floor(index/ATLAS_COLUMNS);
  // Stay a fraction of a texel inside the tile so an edge never samples
  // its atlas neighbor. A small inset keeps cropped model faces aligned.
  const inset=1/128;
  const u0=(col+inset)/ATLAS_COLUMNS;
  const u1=(col+1-inset)/ATLAS_COLUMNS;
  const vTop=1-(row+inset)/atlasRows;
  const vBottom=1-(row+1-inset)/atlasRows;
  const uv=[u0,vBottom,u1,vTop];atlasCoordinates.set(name,uv);return uv;
}

const biomeTint=Object.fromEntries(Object.entries(WORLD_BIOMES).map(([id,b])=>{
  const c=[1,3,5].map(i=>parseInt(b.color.slice(i,i+2),16)/255);
  return [id,[.75+c[0]*.44,.82+c[1]*.25,.55+c[2]*.34]];
}));
// Append one complete ten-word vertex to each section; only expose used data.
const freeTerrainPages=[];
const MAX_FREE_TERRAIN_PAGES=64;
class TerrainVertexStream{
  constructor(){this.pages=[];this.data=null;this.used=2560;this.length=0;this.recycle=meshPagePoolEnabled;}
  push(a,b,c,d,e,f,g,h,i,j){
    let n=this.used,v=this.data;
    if(n===2560){
      v=this.recycle?freeTerrainPages.pop():null;
      if(!v)v=new Float32Array(2560);
      this.data=v;this.pages.push(v);n=0;
    }
    v[n]=a;v[n+1]=b;v[n+2]=c;v[n+3]=d;v[n+4]=e;v[n+5]=f;v[n+6]=g;v[n+7]=h;v[n+8]=i;v[n+9]=j;
    this.used=n+10;this.length+=10;
  }
  copyTo(data,offset){
    const last=this.pages.length-1;
    for(let i=0;i<last;i++,offset+=2560)data.set(this.pages[i],offset);
    if(last>=0)data.set(this.pages[last].subarray(0,this.used),offset);
    this.releasePages();
  }
  releasePages(){
    if(!this.recycle)return;
    for(let i=0;i<this.pages.length&&freeTerrainPages.length<MAX_FREE_TERRAIN_PAGES;i++)freeTerrainPages.push(this.pages[i]);
    this.pages.length=0;this.data=null;
  }
  view(){
    if(this.pages.length===1){const result=this.data.slice(0,this.used);this.releasePages();return result;}
    const result=new Float32Array(this.length);this.copyTo(result,0);return result;
  }
}
function* rebuildChunkMesh(chunk) {
  const startedEpoch=chunk.meshEpoch;
  if (!gl || !voxelLocations) return;
  const typedVerts=meshVertexPagesEnabled;
  const newOutput=typedVerts?()=>new TerrainVertexStream():()=>[];
  const sectionVerts=new Map(),seamTrees=new Map(),doorParts=[];
  let singleTerrainPass=false;
  const lookup=world.meshReader(chunk);
  // Most face/lighting queries revisit the same few vertical pages. Zero
  // means uncached, one means air; all other entries are exact block IDs.
  // Keep the opaque/passable flags beside each interned block type.
  const codeLight=meshLightCodeEnabled;
  const pages=[],ids=new Map(),types=[undefined,undefined],skyCode=[false,false],solidCode=[false,false];
  const cellCode=(x,y,z)=>{
    if(y<0||y>WORLD_CEILING)return 1;
    const lx=x-chunk.originX+16,lz=z-chunk.originZ+16;
    if(lx<0||lx>=48||lz<0||lz>=48)return 0;
    const slot=(y>>3)*9+(lz>>4)*3+(lx>>4),k=((y&7)<<8)|((lz&15)<<4)|(lx&15);
    let page=pages[slot];
    if(!page)pages[slot]=page=new Uint16Array(2048);
    const cached=page[k];if(cached)return cached;
    const type=lookup(x,y,z);
    if(!type){page[k]=1;return 1;}
    let code=ids.get(type);
    if(code===undefined){
      code=types.length;types.push(type);ids.set(type,code);
      if(codeLight){const m=BLOCK_BY_ID.get(type);
        skyCode[code]=!!type&&!m?.cutout&&!m?.plant&&!m?.fluid&&!m?.partial;
        solidCode[code]=!!type&&!m?.plant&&!m?.fluid&&!m?.partial;}
    }
    page[k]=code;return code;
  };

  const referenceMeshType=(x,y,z)=>{
    if(y<0||y>WORLD_CEILING)return undefined;
    const lx=x-chunk.originX+16,lz=z-chunk.originZ+16;
    if(lx<0||lx>=48||lz<0||lz>=48)return lookup(x,y,z);
    const slot=(y>>3)*9+(lz>>4)*3+(lx>>4),k=((y&7)<<8)|((lz&15)<<4)|(lx&15);
    let page=pages[slot];
    if(!page)pages[slot]=page=new Uint16Array(2048);
    const cached=page[k];if(cached)return types[cached];
    const type=lookup(x,y,z);
    if(!type){page[k]=1;return undefined;}
    let code=ids.get(type);
    if(code===undefined){code=types.length;types.push(type);ids.set(type,code);}
    page[k]=code;return type;
  };
  const meshType=codeLight?(x,y,z)=>{const code=cellCode(x,y,z);return code?types[code]:lookup(x,y,z);}:referenceMeshType;
  const sameGlass=(x,y,z)=>meshType(x,y,z)==='glass_block';
  // Use the same neighbour information for face ownership and height, even
  // when the next chunk is still being published.
  const meshLavaHeight=(x,y,z)=>{
    if(meshType(x,y,z)!=='lava')return 0;
    if(meshType(x,y+1,z)==='lava')return 1;
    const b=world.getBlock(x,y,z);
    return b?.falling?1:b?.strength!=null?.16+b.strength*.14:.9;
  };
  const trunkAt=(x,y,z)=>!!saplingForLog(meshType(x,y,z));
  const survivalLighting=mode==='survival';
  const fractureAt=solidCullEnabled&&survivalLighting?world.meshFractureReader(chunk):world.fractureStyleAt;
  const solidDefault=(x,y,z)=>{const type=meshType(x,y,z),material=BLOCK_BY_ID.get(type);return !!type&&!material?.plant&&!material?.fluid&&(!material?.partial);}; const solidMesh=codeLight?(x,y,z)=>{const code=cellCode(x,y,z);return code?solidCode[code]:solidDefault(x,y,z);}:solidDefault;
  const lightPassable=(x,y,z)=>!solidMesh(x,y,z);
  const emitters=world.lightsNear(chunk.cx,chunk.cz).filter(t=>Math.max(0,chunk.originX-t.x,t.x-(chunk.originX+15))+Math.max(0,chunk.originZ-t.z,t.z-(chunk.originZ+15))<=15);
  yield;
  const level=emitters.length?terrainLightFlood(emitters,lightPassable):null;
  if(level)yield;
  const anomalies=world.liminalLightsNear(chunk.cx,chunk.cz);
  const witchLevels=anomalies.length?[]:null;
  if(witchLevels)for(const id of LIMINAL_LIGHTS){
    const sources=anomalies.filter(t=>t.type===id);
    witchLevels.push(sources.length?terrainLightFlood(sources,lightPassable,()=>8,true):null);
    if(sources.length)yield;
  }
  const skyOpaqueType=actorSkyOpaque;
  const skyOpaque=codeLight?(x,y,z)=>{const code=cellCode(x,y,z);return code?skyCode[code]:skyOpaqueType(lookup(x,y,z));}:(x,y,z)=>skyOpaqueType(meshType(x,y,z));
  const sky=sceneSkylight(skyOpaque,chunk.originX,chunk.originZ,pagedSkyEnabled,denseSkyColumnsEnabled);
  const skyPassable=(x,y,z)=>!skyOpaque(x,y,z);
  const aoShapes=new Map();
  const aoSolid=(x,y,z)=>{
    const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),id=meshType(ix,iy,iz);
    if(!id)return false;
    const m=BLOCK_BY_ID.get(id);
    if(!m||m.plant||m.fluid||m.cutout)return false;
    if(!m.partial)return skyOpaqueType(id);
    let boxes=aoShapes.get(id);
    if(boxes===undefined){
      const f=furnitureMesh(id);
      boxes=f?.boxes.map(({bounds:b})=>{
        const [a,c]=rotateXZ(b[0],b[2],f.dir??0),[d,e]=rotateXZ(b[3],b[5],f.dir??0);
        return [Math.min(a,d),b[1],Math.min(c,e),Math.max(a,d),b[4],Math.max(c,e)];
      })??[];
      aoShapes.set(id,boxes);
    }
    const p=[x-ix,y-iy,z-iz];
    return boxes.some(b=>p.every((v,i)=>v>b[i]&&v<b[i+3]));
  };
  const triOrder = [0, 1, 2, 0, 2, 3];
  let visited=0;
  const faceSample=faceCacheEnabled?makeFaceLightSampler():null,faceSky=new Uint8Array(4),faceTorch=new Uint8Array(4);
  const colorFaceSample=witchLevels&&faceSample&&caveFaceBatchEnabled?makeCaveFaceLightSampler(faceSample):null;
  const packedCorners=new Float32Array(4),snowRoofCache=new Int16Array(256).fill(-2);
  // Resolve each block palette entry once for this mesh, rather than running
  // the orientation/asset classifiers and allocating tint arrays per voxel.
  const styles=new Map(),faceUvs=new Map();
  function styleFor(id){
    let style=styles.get(id);if(style)return style;
    const material=BLOCK_BY_ID.get(id),placed=stationInfo(id),doorInfo=doorPart(id),bed=bedPart(id);
    const modelId=placed?.item??(bed?BED_ITEM:fixtureItem(id)),visibleCube=cubeVisualIds.has(modelId);
    const candidate=customAssetModels.get(modelId),leaf=!!saplingForLeaf(id),seasonLeaf=foliageKind(id);
    style={material,placed,doorInfo,bed,visibleCube,leaf,seasonLeaf,door:visibleCube?null:doorInfo,
      art:visibleCube||id===BED_ITEM?null:candidate,tint:tintFor(id),
      biomeTinted:id==='grass'&&!cubeTextureIds.has(id),wearKind:profile?.city?cityWearKind(id):0,tiles:null};
    styles.set(id,style);return style;
  }
  const hidesCache=new Map();
  const hidesNeighbor=id=>{
    if(!id)return true;
    let hides=hidesCache.get(id);
    if(hides===undefined){
      const art=customAssetModels.get(stationItem(id));
      hides=!art||Boolean(art.fullCube);hidesCache.set(id,hides);
    }
    return hides;
  };
  const solidFaces=new Map();
  function coveredFace(id){
    if(!id)return 0;
    let k=solidFaces.get(id);
    if(k===undefined){
      const m=BLOCK_BY_ID.get(id);
      k=!hidesNeighbor(id)||m?.plant||m?.fluid||m?.partial?0:m?.cutout?1:2;
      solidFaces.set(id,k);
    }
    return k;
  }
  const occlusion=new Uint8Array(4),alternate=[0,1,3,1,2,3];
  for (const block of world.meshBlocks(chunk,id=>skyOpaqueType(id)&&hidesNeighbor(id))) {
    if(++visited%48===0)yield;
    const style=styleFor(block.type),material=style.material,height=material?.plant;
    const stain=block.type.startsWith('stained_glass_')||block.type.startsWith('stained_pane_');
    const molten=block.type==='lava';
    if(material?.fluid&&!molten)continue;
    if(molten||isGlassBuilding(block.type)||isWindowItem(fixtureItem(block.type)))singleTerrainPass=true;
    let output;
    if(block.rootChunk){
      output=seamTrees.get(block.rootChunk);
      if(!output){output=newOutput();seamTrees.set(block.rootChunk,output);}
    }else{
      const slice=Math.floor(block.y/16);
      output=sectionVerts.get(slice);if(!output){output=newOutput();sectionVerts.set(slice,output);}
    }
    const col=chunk.blocks.columns[(block.z-chunk.originZ)*16+block.x-chunk.originX];
    const tint=style.biomeTinted&&col?.config?biomeTint[col.biome]:style.tint;
    const wear=style.wearKind&&block.y>=CITY_GROUND-4&&inCity(block.x,block.z)?cityWearTint(style.wearKind,block.x,block.y,block.z,tint):null;
    const {placed,doorInfo,bed,visibleCube,door,art}=style;
    const rotation=saplingForLog(block.type)&&timberAngles.get([block.x,block.y,block.z].join());
    if(rotation){
      const m=timberPose(rotation,block.x-chunk.originX,block.y,block.z-chunk.originZ);
      for(const face of FACE_LIST){
        const [u,v,U,V]=tileCoordinates(textureForFace(block.type,face.name)),uv=[[u,v],[U,v],[U,V],[u,V]];
        const [a,b,c]=face.delta,n=[m[0]*a+m[4]*b,m[1]*a+m[5]*b+m[9]*c,m[6]*b+m[10]*c];
        const side=Math.abs(n[1])>.7071?(n[1]>0?4:5):Math.abs(n[0])>.7071?(n[0]>0?0:1):(n[2]>0?2:3);
        const [dx,dy,dz]=FACE_LIST[side].delta,x=block.x+dx,y=block.y+dy,z=block.z+dz;
        const packed=side+(level?.(x,y,z)??0)*8+sky(x,y,z)*128;
        for(const i of triOrder){
          const [u0,v0,w0]=face.corners[i],q=u0-.5,h=v0-.5,t=w0-.5;
          output.push(m[12]+m[0]*q+m[4]*h,m[13]+m[1]*q+m[5]*h+m[9]*t,m[14]+m[6]*h+m[10]*t,
            ...uv[i],encodeCityWear((side===4?wear?.top:wear?.side)?.[0]??tint[0],wear),(side===4?wear?.top:wear?.side)?.[1]??tint[1],(side===4?wear?.top:wear?.side)?.[2]??tint[2],FACE_LIST[side].shade,packed);
        }
      }
      continue;
    }
    const joined=placed?.item==='chest'?chestArtMask(block.x,block.y,block.z,block.type,world.getMeshType):isConnectedFixture(block.type)?fenceMask(block.x,block.y,block.z,meshType,fullFenceNeighbor):0;
    if(door){
      output=newOutput();
      doorParts.push({key:doorMotionKey(block.x,block.y-(door.half==='top'?1:0),block.z),open:door.open,output});
    }
    if(art?.world){
      if(door?.half==='top'||bed&&!bed.head)continue;
      let tested=0,hidden=0;
      const fixture=material?.partial?furnitureMesh(block.type):null;
      const dir=placed?.dir??fixture?.dir??0;
      const openOffset=door?.open ? .875 : 0;
      const g=art.world,dx=block.x-chunk.originX,dz=block.z-chunk.originZ;
      for(let i=0;i<g.length;i+=18){
        const normal=art.normals[i/6],face=normal>=4?normal:FIXTURE_NORMALS[dir][normal];
        const delta=FACE_LIST[face].delta;
        if(art.fullCube){
          const bit=1<<face;
          if(!solidCullEnabled||!(tested&bit)){
            const adjacent=meshType(block.x+delta[0],block.y+delta[1],block.z+delta[2]);
            tested|=bit;
            if(hidesNeighbor(adjacent)&&terrainFaceOccluded(material,adjacent,BLOCK_BY_ID.get(adjacent)))hidden|=bit;
          }
          if(hidden&bit)continue;
        }
        const center=art.fullCube?[.5,.5]:rotateXZ((g[i]+g[i+6]+g[i+12])/3,(g[i+2]+g[i+8]+g[i+14])/3-openOffset,dir);
        const centerY=(g[i+1]+g[i+7]+g[i+13])/3;
        for(let j=i;j<i+18;j+=6){
          const [x,z]=rotateXZ(g[j],g[j+2]-openOffset,dir),y=g[j+1];
          // Nudge toward the triangle center along the face, and outward across
          // it. This selects the air cell even at a shared cube corner.
          const ax=block.x+Math.floor(x+.001*(center[0]-x+delta[0]));
          const ay=block.y+Math.floor(y+.001*(centerY-y+delta[1]));
          const az=block.z+Math.floor(z+.001*(center[1]-z+delta[2]));
          const corner=[x+block.x-ax>=.5,y+block.y-ay>=.5,z+block.z-az>=.5];
          const ambient=sampleFaceLight(sky,skyPassable,ax,ay,az,delta,corner,occlusion);
          const torch=sampleFaceLight(level,lightPassable,ax,ay,az,delta,corner);
          const strange=witchLevels?packCaveLight(witchLevels,f=>sampleFaceLight(f,lightPassable,ax,ay,az,delta,corner)):0;
          const packed=face+torch*8+ambient*128+strange*2048;
          const wc=face===4?wear?.top:wear?.side;
          output.push(dx+x,block.y+y,dz+z,g[j+3],g[j+4],encodeCityWear(wc?.[0]??1,wear),wc?.[1]??1,wc?.[2]??1,g[j+5]+4*occlusion[0],packed);
        }
      }
      continue;
    }
    const furniture=!visibleCube&&material?.partial?furnitureMesh(block.type,joined):null;
    if(furniture){
      const pane=isWindowItem(fixtureItem(block.type)),glassBounds=pane?worldFurnitureBounds(block.type):null;
      const lm=(level?.(block.x,block.y,block.z)??0)*8+sky(block.x,block.y,block.z)*128;
      const chest=isChest(block.type)?builtInChestParts(joined):null;
      const fixedOutput=output;
      for(const part of chest?[...chest.body,chest.lid]:furniture.boxes){
        const {bounds,tile,skip,uvPixels}=part;
        if(part===chest?.lid){
          output=newOutput();
          doorParts.push({key:'chest/'+platformKey(block.x,block.y,block.z),open:false,output,dir:furniture.dir,hingeY:chest.hingeY});
        }else output=fixedOutput;
        for(const [j,face] of FACE_LIST.entries()){
          if(skip?.includes(face.name))continue;
          if(glassBounds){
            const d=FACE_LIST[j>=4?j:FIXTURE_NORMALS[furniture.dir][j]].delta;
            if(glassContactFace(glassBounds,d,glassContactNeighbor(block.type,
              meshType(block.x+d[0],block.y+d[1],block.z+d[2]))))continue;
          }
          const key=tile?(tile[face.name]??tile.side??tile.all):textureForFace(block.type,face.name);
          const [u0,v0,u1,v1]=lanternFaceUV(tileCoordinates(key),uvPixels?.[face.name]);
          let uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
          if(isBed(block.type)&&face.name==='top')uvs=[[u0,v1],[u0,v0],[u1,v0],[u1,v1]];
          if(isBed(block.type)&&face.name==='right')uvs=[[u1,v0],[u0,v0],[u0,v1],[u1,v1]];
          const deltaAO=FACE_LIST[j>=4?j:FIXTURE_NORMALS[furniture.dir][j]].delta;
          const [centerAOX,centerAOZ]=rotateXZ((bounds[0]+bounds[3])*.5,(bounds[2]+bounds[5])*.5,furniture.dir);
          const centerAO=[block.x+centerAOX,block.y+(bounds[1]+bounds[4])*.5,block.z+centerAOZ];
          const cornerValues=face.corners.map(c=>{
            const [x,z]=rotateXZ(bounds[c[0]?3:0],bounds[c[2]?5:2],furniture.dir);
            return shapeCornerAO([block.x+x,block.y+bounds[c[1]?4:1],block.z+z],deltaAO,centerAO,aoSolid);
          });
          const faceOrder=cornerValues[0]+cornerValues[2]>cornerValues[1]+cornerValues[3]?alternate:triOrder;
          for(const i of faceOrder){
            const c=face.corners[i],[x,z]=rotateXZ(bounds[c[0]?3:0],bounds[c[2]?5:2],furniture.dir);
            const y=bounds[c[1]?4:1];
            const faceIndex=j>=4?j:FIXTURE_NORMALS[furniture.dir][j];
            let lightbits=lm;
            const cornerAO=cornerValues[i];
            if(door){
              const delta=FACE_LIST[faceIndex].delta;
              const [cx,cz]=rotateXZ((bounds[0]+bounds[3])*.5,(bounds[2]+bounds[5])*.5,furniture.dir);
              const cy=(bounds[1]+bounds[4])*.5;
              const ax=block.x+Math.floor(x+(cx-x)*.001+delta[0]*.02);
              const ay=block.y+Math.floor(y+(cy-y)*.001+delta[1]*.02);
              const az=block.z+Math.floor(z+(cz-z)*.001+delta[2]*.02);
              const corner=[block.x+x-ax>=.5,block.y+y-ay>=.5,block.z+z-az>=.5];
              const side=sampleFaceLight(level,lightPassable,ax,ay,az,delta,corner);
              const ambient=sampleFaceLight(sky,skyPassable,ax,ay,az,delta,corner,occlusion);
              const strange=witchLevels?packCaveLight(witchLevels,f=>sampleFaceLight(f,lightPassable,ax,ay,az,delta,corner)):0;
              lightbits=side*8+ambient*128+strange*2048;
            }
            output.push(block.x-chunk.originX+x,block.y+y,block.z-chunk.originZ+z,
              ...uvs[i],encodeCityWear((faceIndex===4?wear?.top:wear?.side)?.[0]??1,wear),stain?3:(faceIndex===4?wear?.top:wear?.side)?.[1]??1,(faceIndex===4?wear?.top:wear?.side)?.[2]??1,face.shade+4*cornerAO,lightbits+faceIndex);
          }
        }
      }
      continue;
    }
    if(material?.rock&&!visibleCube){
      const tile=tileCoordinates(material.rock);
      const lighting=(level?.(block.x,block.y,block.z)??0)*8+sky(block.x,block.y,block.z)*128;
      for(const part of pebbleParts(block.x,block.y,block.z)){
        const {bounds,angle}=part,[x0,y0,z0,x1,y1,z1]=bounds;
        const quarter=Math.round(angle/(Math.PI/2))%4;
        for(const [j,face] of FACE_LIST.entries()){
          if(face.name==='bottom')continue;
          const [u0,v0,u1,v1]=pebbleFaceUV(tile,face.corners,bounds),uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
          for(const i of triOrder){
            const [x,y,z]=face.corners[i];
            const [rx,rz]=rotatePebbleXZ(part,x?x1:x0,z?z1:z0);
            const normal=j>=4?j:FIXTURE_NORMALS[quarter][j];
            output.push(block.x-chunk.originX+rx,block.y+(y?y1:y0),block.z-chunk.originZ+rz,
              ...uvs[i],1,1,1,FACE_LIST[normal].shade,lighting+normal);
          }
        }
      }
      continue;
    }
    if(block.type==='bamboo'&&!visibleCube){
      const tile=tileCoordinates('bamboo'),light=(level?.(block.x,block.y,block.z)??0)*8+sky(block.x,block.y,block.z)*128;
      const quad=(corners,region,normal,leaf=false)=>{
        const [u,v,r,b]=lanternFaceUV(tile,region),uv=[[u,v],[r,v],[r,b],[u,b]];
        for(const i of triOrder){
          const [x,y,z]=corners[i];
          output.push(block.x-chunk.originX+x,block.y+y,block.z-chunk.originZ+z,...uv[i],1,leaf&&(i===1||i===2)?-1:1,1,FACE_LIST[normal].shade,light+normal);
        }
      };
      const crown=meshType(block.x,block.y+1,block.z)!=='bamboo';
      for(const [j,face] of FACE_LIST.entries()){
        if(face.name==='bottom'||face.name==='top'&&!crown)continue;
        quad(face.corners.map(([x,y,z])=>[(7+2*x)/16,y,(7+2*z)/16]),face.name==='top'?[7,1,2,2]:[6,0,4,16],j);
      }
      if(crown)for(const [dx,dz,h] of [[.37,.12,.36],[-.25,.29,.55],[.02,-.38,.66]]){
        quad([[.5,h,.5],[.5+dx,h,.5+dz],[.5+dx,h+.34,.5+dz],[.5,h+.34,.5]],[0,0,6,8],4,true);
      }
      continue;
    }
    if(height&&!visibleCube){
      const n=plantTexels(height),h=n/16;
      const [u0,v0,u1,v1]=lanternFaceUV(tileCoordinates(plantTextureName(block.type)),[0,0,16,n]);
      const varied=Object.hasOwn(BIOME_DECOR,block.type)&&!['bamboo','cactus','sunflower'].includes(block.type);
      const form=varied?plantForm(block.x,block.z,height):null;
      const uvs=form?.flip?[[u1,v0],[u0,v0],[u0,v1],[u1,v1]]:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
      const packed=4+(level?.(block.x,block.y,block.z)??0)*8+sky(block.x,block.y,block.z)*128;
      const kelp=block.type==="sea_kelp",sway=!kelp&&!material.rock&&!["torch","cactus","shelf_mushroom","pale_moss","pink_petals"].includes(block.type);let below=0;
      if(kelp)for(let i=1;i<=5&&meshType(block.x,block.y-i,block.z)==="sea_kelp";i++)below=i;
      for(const diag of [false,true]){
        const low=diag?.85:.15,high=diag?.15:.85;
        const xAxis=form?form.ux+(diag?-form.vx:form.vx):.35;
        const zAxis=form?form.uz+(diag?-form.vz:form.vz):high-.5;
        const inv=.5/(Math.hypot(xAxis,zAxis)||1),dx=xAxis*inv,dz=zAxis*inv;
        const quad=[[.5-dx,0,.5-dz],[.5+dx,0,.5+dz],[.5+dx,h,.5+dz],[.5-dx,h,.5-dz]];
        for(const i of triOrder){
          const [x,y,z]=quad[i];output.push(block.x-chunk.originX+x,block.y+y,block.z-chunk.originZ+z,...uvs[i],1,sway&&y>0?-1:1,1,kelp?Math.min(1,(below+y)*.21):.9,kelp?-packed-1:packed);
        }
      }
      continue;
    }
    const dir=placed?.dir??(visibleCube?(doorInfo?.dir??bed?.dir??furnitureMesh(block.type)?.dir??0):0);
    const leafCube=!visibleCube&&style.leaf;
    const fullGlass=isFullGlass(block.type),joinsGlass=block.type==='glass_block'&&!cubeTextureIds.has('glass_block');
    const lavaTop=molten?meshLavaHeight(block.x,block.y,block.z):1;
    let lavaBanks=0,lavaCorners;
    if(molten){
      const {x,y,z}=block;
      if(block.falling||meshType(x,y+1,z)==='lava'||meshType(x,y-1,z)==='lava')lavaBanks|=16;
      lavaCorners=[lavaCornerHeight(x,y,z,meshLavaHeight),lavaCornerHeight(x+1,y,z,meshLavaHeight),
        lavaCornerHeight(x,y,z+1,meshLavaHeight),lavaCornerHeight(x+1,y,z+1,meshLavaHeight)];
      if(coveredFace(meshType(x-1,y,z))===2)lavaBanks|=1;
      if(coveredFace(meshType(x+1,y,z))===2)lavaBanks|=2;
      if(coveredFace(meshType(x,y,z-1))===2)lavaBanks|=4;
      if(coveredFace(meshType(x,y,z+1))===2)lavaBanks|=8;
    }
    const fastCube=solidMaskEnabled&&!molten&&!leafCube&&!material?.cutout&&!fullGlass&&!timberAngles.size;
    let mask=63;
    if(fastCube){
      const {x,y,z}=block;
      mask=Number(coveredFace(meshType(x+1,y,z))!==2)|Number(coveredFace(meshType(x-1,y,z))!==2)<<1|
        Number(coveredFace(meshType(x,y,z+1))!==2)<<2|Number(coveredFace(meshType(x,y,z-1))!==2)<<3|
        Number(coveredFace(meshType(x,y+1,z))!==2)<<4|Number(y>WORLD_FLOOR&&coveredFace(meshType(x,y-1,z))!==2)<<5;
      if(!mask)continue;
    }
    let glitchBits=!survivalLighting?0:solidCullEnabled?null:fractureAt(block.x,block.y,block.z,block.type)*FRACTURE_FACE_BIT;
    const localX=block.x-chunk.originX,localZ=block.z-chunk.originZ;
    let tiles=style.tiles;
    for(let faceIndex=0;faceIndex<FACE_LIST.length;faceIndex++){
      if(!(mask&(1<<faceIndex)))continue;
      const face=FACE_LIST[faceIndex];
      const ax=block.x+face.delta[0],ay=block.y+face.delta[1],az=block.z+face.delta[2];
      if(ay<WORLD_FLOOR)continue;
      const adjacent=fastCube?null:meshType(ax,ay,az);
      const lavaLow=molten&&adjacent==='lava'&&faceIndex<4?meshLavaHeight(ax,ay,az):0;
      if(molten&&adjacent==='lava'&&(faceIndex>=4||lavaLow>=.999||lavaTop<.999))continue;
      const movedLog=(!solidCullEnabled||timberAngles.size!==0)&&saplingForLog(adjacent)&&timberAngles.has([ax,ay,az].join());
      const covered=fastCube||movedLog?0:coveredFace(adjacent);
      const glassGap=molten&&(isFullGlass(adjacent)||isWindowItem(fixtureItem(adjacent)))?.004:0;
      if(covered===2||covered===1&&material?.cutout&&(!fullGlass||isFullGlass(adjacent))){
        if(!leafCube||!saplingForLeaf(adjacent)||cubeVisualIds.has(adjacent)||customAssetModels.has(adjacent)||
           !keepTrunkLeafInterface(block.x,block.y,block.z,face.delta,trunkAt))continue;
      }
      glitchBits??=fractureAt(block.x,block.y,block.z,block.type)*FRACTURE_FACE_BIT;
      tiles??=(style.tiles=FACE_LIST.map(f=>makeTerrainFacePicker(textureForFace(block.type,f.name),f.name,block.type)));
      const localIndex=dir&&faceIndex<4?FIXTURE_NORMALS[dir].indexOf(faceIndex):faceIndex;
      const tile=joinsGlass?{name:connectedGlassTile(face,block.x,block.y,block.z,sameGlass),cornerOrder:normalFaceUV}:tiles[localIndex](block.x,block.y,block.z);
      let uvs=faceUvs.get(tile.name);
      if(!uvs){const [u0,v0,u1,v1]=tileCoordinates(tile.name);uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];faceUvs.set(tile.name,uvs);}
      const shade=molten?2:faceIndex===4&&block.type==='packed_ice'&&col.frozenSurface&&block.y===col.waterY?-face.shade:face.shade;
      let faceCave=null;
      if(faceSample){
        const plan=faceLightPlan(face);
        if(colorFaceSample)faceCave=colorFaceSample(witchLevels,lightPassable,ax,ay,az,plan);
        faceSample(sky,skyPassable,ax,ay,az,plan,faceSky,occlusion);
        if(level)faceSample(level,lightPassable,ax,ay,az,plan,faceTorch);
      }
      for(let j=0;j<4;j++){
        const corner=face.corners[j];
        const ambient=faceSample?faceSky[j]:sampleFaceLight(sky,skyPassable,ax,ay,az,face.delta,corner,occlusion,j);
        const torch=faceSample?(level?faceTorch[j]:0):sampleFaceLight(level,lightPassable,ax,ay,az,face.delta,corner);
        const strange=faceCave?faceCave[j]:witchLevels?packCaveLight(witchLevels,f=>sampleFaceLight(f,lightPassable,ax,ay,az,face.delta,corner)):0;
        packedCorners[j]=faceIndex+torch*8+ambient*128+strange*2048+glitchBits;
      }
      let snowTop=false;
      if(faceIndex===4&&!molten&&!material?.partial&&rainRoof(block.type)&&block.type!=='snow_block'){
        const colKey=localZ*16+localX;
        if(snowRoofCache[colKey]===-2)snowRoofCache[colKey]=world.roofY(block.x,block.z,rainRoof);
        const zone=columnZone(col);
        snowTop=snowRoofCache[colKey]===block.y&&snowZone(zone,'winter');
      }
      // Prefer the brighter diagonal to avoid dark triangular streaks.
      const order=occlusion[0]+occlusion[2]>occlusion[1]+occlusion[3]?alternate:triOrder;

      const faceTint=(faceIndex===4?wear?.top:wear?.side)??tint;
      const packedRed=encodeCityWear(encodeFoliageRed(faceTint[0],style.seasonLeaf),wear);
      if(meshAssemblyEnabled){
        // Keep output ordering and arithmetic unchanged. The two triangles
        // share one material and face offsets; only the corner fields vary.
        const green=stain?3:faceTint[1],blue=molten?lavaBanks:snowTop?-faceTint[2]:faceTint[2];
        const sign=Math.sign(shade)*4,dx=face.delta[0]*glassGap,dy=face.delta[1]*glassGap,dz=face.delta[2]*glassGap;
        const rotation=faceIndex>=4?(faceIndex===4?dir:-dir)+4:0,cornerOrder=tile.cornerOrder;
        for(let j=0;j<6;j++){
          const i=order[j],corner=face.corners[i],uv=uvs[cornerOrder[faceIndex>=4?((i+rotation)%4):i]];
          let lift=corner[1];
          if(molten){
            const shared=lavaCorners[corner[0]+2*corner[2]];
            lift=corner[1]?(lavaTop<.999?shared??lavaTop:1):(lavaLow>0?shared??lavaLow:0);
          }
          output.push(localX+corner[0]-dx,block.y+lift-dy,localZ+corner[2]-dz,
            uv[0],uv[1],packedRed,green,blue,shade+sign*occlusion[i],packedCorners[i]);
        }
      }else

      for (const cornerIndex of order) {
        const corner = face.corners[cornerIndex],packed=packedCorners[cornerIndex];
        const uv = uvs[tile.cornerOrder[faceIndex>=4?((cornerIndex+(faceIndex===4?dir:-dir)+4)%4):cornerIndex]];
        let lift=corner[1];
        if(molten){
          const shared=lavaCorners[corner[0]+2*corner[2]];
          lift=corner[1]?(lavaTop<.999?shared??lavaTop:1):(lavaLow>0?shared??lavaLow:0);
        }
        output.push(
          localX+corner[0]-face.delta[0]*glassGap, block.y+lift-face.delta[1]*glassGap, localZ+corner[2]-face.delta[2]*glassGap,
          uv[0], uv[1], packedRed, stain?3:faceTint[1], molten?lavaBanks:snowTop?-faceTint[2]:faceTint[2], shade+Math.sign(shade)*4*occlusion[cornerIndex], packed,
        );
      }
    }
  }
  yield;
  const treeRanges=[],doorBands=new Map(),terrainSections=[];
  const lengths=m=>[...m.values()].reduce((n,v)=>n+v.length,0);
  const data=new Float32Array(lengths(sectionVerts)+lengths(seamTrees)+doorParts.reduce((n,d)=>n+d.output.length,0));
  let offset=0,bounds=null;
  for(const [slice,verts] of [...sectionVerts].sort((a,b)=>a[0]-b[0])){
    if(!verts.length)continue;
    const end=offset+verts.length;if(typedVerts)verts.copyTo(data,offset);else data.set(verts,offset);
    const sectionBounds=yield* meshBounds(data.subarray(offset,end));
    terrainSections.push({slice,first:offset/10,count:verts.length/10,bounds:sectionBounds});
    bounds=unionMeshBounds(bounds,sectionBounds);offset=end;yield;
  }
  const fixedEnd=offset;
  for(const door of doorParts){
    if(!door.output.length)continue;
    const verts=typedVerts?door.output.view():new Float32Array(door.output);
    const band={open:door.open,first:offset/10,count:verts.length/10,vertices:verts,dir:door.dir,hingeY:door.hingeY};
    const group=doorBands.get(door.key);
    if(group)group.push(band);else doorBands.set(door.key,[band]);
    data.set(verts,offset);offset+=verts.length;
  }
  const baseCount=offset/10;
  for(const [root,positions] of seamTrees){
    if(!positions.length)continue;
    treeRanges.push([root,offset/10,positions.length/10]);if(typedVerts)positions.copyTo(data,offset);else data.set(positions,offset);offset+=positions.length;
  }
  bounds=unionMeshBounds(bounds,yield* meshBounds(data.subarray(fixedEnd)));
  const compact=nearIndexEnabled?(yield* nearIndexMesh(data)):null;
  if(chunk.meshEpoch!==startedEpoch)return;
  const stage={treeRanges,baseCount,doorBands,bounds,data,nearVertices:compact?.vertices??null,nearIndices:compact?.indices??null,terrainSections,singleTerrainPass,epoch:chunk.meshEpoch};
  const group=meshEditGroups.get(chunk);
  if(group)group.chunks.set(chunk,stage);
  else{installChunkGeometry(chunk,stage);meshUrgent.delete(chunk);}
  chunk.dirty=false;world.syncMeshDirty(chunk);
}
function installChunkGeometry(chunk,{treeRanges,baseCount,doorBands,bounds,data,nearVertices,nearIndices,terrainSections,singleTerrainPass,epoch}){
  chunk.singleTerrainPass=singleTerrainPass;
  chunk.publishedEpoch=epoch;
  if(shadowNearReuse)chunk.shadowDrawRevision=(chunk.shadowDrawRevision??0)+1;
  chunk.terrainSections=terrainSections;chunk.treeRanges=treeRanges;chunk.baseCount=baseCount;chunk.doorBands=doorBands;chunk.renderBounds=bounds;
  chunk.buffer ??= gl.createBuffer();
  if(nearIndices)chunk.nearIndex??=gl.createBuffer();
  else if(chunk.nearIndex){gl.deleteBuffer(chunk.nearIndex);chunk.nearIndex=null;}
  const indexed=!!chunk.nearIndex;
  gl.bindBuffer(gl.ARRAY_BUFFER, chunk.buffer);
  uploadChunkData(indexed?nearVertices:data);
  if(indexed){
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,chunk.nearIndex);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,nearIndices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
  }
  chunk.count=data.length/10;
  // Publish a new chunk only when its first terrain and water meshes both exist.
  // Edits to loaded chunks keep the previous water/terrain visible while rebuilding.
  if(!chunk.meshReady){
    if(world.dryLiquidChunk(chunk)){
      chunk.waterCount=0;chunk.waterPlanes=new Map();chunk.waterBounds=null;
      chunk.liquidDirty=false;chunk.meshReady=true;meshRevision++;
    }else chunk.liquidDirty=true;
  }else meshRevision++;
  world.syncMeshDirty(chunk);
}

// Shared indices for fixed-order water quads; 0xffff is reserved in WebGL2.
const MAX_WATER_QUADS=16383,waterQuad=[0,1,2,3],waterTriangles=[0,1,2,0,2,3];
let waterQuadIndex=null,waterQuadCapacity=0;
function ensureWaterIndices(faces){
  if(faces<=waterQuadCapacity)return waterQuadIndex;
  const buffer=waterQuadIndex??gl.createBuffer();
  if(!buffer)return null;
  const capacity=Math.min(MAX_WATER_QUADS,2**Math.ceil(Math.log2(faces)));
  const indices=new Uint16Array(capacity*6);
  for(let i=0,j=0;i<capacity;i++,j+=6){
    const p=i*4;indices[j]=p;indices[j+1]=p+1;indices[j+2]=p+2;
    indices[j+3]=p;indices[j+4]=p+2;indices[j+5]=p+3;
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,null);
  waterQuadCapacity=capacity;waterQuadIndex=buffer;return buffer;
}
function expandWaterQuads(data){
  const triangles=new Float32Array(data.length/40*60);
  for(let i=0,j=0;i<data.length;i+=40,j+=60){
    triangles.set(data.subarray(i,i+30),j);
    triangles.set(data.subarray(i,i+10),j+30);
    triangles.set(data.subarray(i+20,i+40),j+40);
  }
  return triangles;
}
function* rebuildLiquidMesh(chunk){
  if(!gl||!voxelLocations)return;
  const indexed=useWaterIndices,packed=indexed||packWaterCorners;
  const liquid=[],triOrder=indexed?waterQuad:waterTriangles;
  const heights=packed?new Float64Array(4):null,edges=packed?new Float64Array(4):null;
  const [u0,v0,u1,v1]=tileCoordinates('water'),uvs=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
  const corners=new Map(),planes=new Map(),lookup=world.meshReader(chunk);
  const shoreClearance=makeShoreSampler(chunk.originX,chunk.originZ,lookup,type=>{
    if(!type||type==='water')return false;
    const material=BLOCK_BY_ID.get(type);
    return !material?.plant&&!material?.cutout;
  });
  function cornerHeight(x,y,z){
    const k=(y*18+z-chunk.originZ+1)*18+x-chunk.originX+1;
    if(packed){const cached=corners.get(k);if(cached!==undefined)return cached;}
    else if(corners.has(k))return corners.get(k);
    let sum=0,n=0,full=false;
    for(let dx=-1;dx<=0;dx++)for(let dz=-1;dz<=0;dz++){
      const b=world.getMeshBlock(x+dx,y,z+dz);
      if(b?.type!=='water'&&b?.type!=='sea_kelp')continue;
      const above=lookup(x+dx,y+1,z+dz);if(above==='water'||above==='sea_kelp')full=true;
      const h=waterHeight(b.strength),weight=h>=.82?6:1;
      sum+=h*weight;n+=weight;
    }
    const h=full?1:n?sum/n:0;corners.set(k,h);return h;
  }
  let visited=0;
  for(const {x,y,z,falling,strength,flowX=0,flowZ=0} of world.liquidBlocks(chunk)){
    if(++visited%48===0)yield;
    for(const [faceIndex,face] of FACE_LIST.entries()){
      const ax=x+face.delta[0],ay=y+face.delta[1],az=z+face.delta[2];
      if(ay<WORLD_FLOOR)continue;
      const type=lookup(ax,ay,az),material=BLOCK_BY_ID.get(type);
      if(type==='water'||material?.waterlogged||type&&!material?.plant&&!material?.cutout)continue;
      if(faceIndex===4&&!falling&&strength==null){const h=y+waterHeight();planes.set(h,(planes.get(h)??0)+1);}
      if(packed){
        const shore=faceIndex===4&&!falling,lx=x-chunk.originX,lz=z-chunk.originZ,fx=.5+.5*flowX,fz=.5+.5*flowZ,flow=falling?0:1,tag=faceIndex+15*128;
        for(let j=0;j<4;j++){
          const p=face.corners[j],xx=x+p[0],zz=z+p[2];
          heights[j]=y+(p[1]?cornerHeight(xx,y,zz):0);
          edges[j]=shore?shoreClearance(xx,y,zz):0;
        }
        for(const j of triOrder){const p=face.corners[j],uv=uvs[j];liquid.push(lx+p[0],heights[j],lz+p[2],uv[0],uv[1],fx,flow,fz,edges[j],tag);}
        continue;
      }
      for(const j of triOrder){
        const [dx,dy,dz]=face.corners[j];
        liquid.push(x-chunk.originX+dx,y+(dy?cornerHeight(x+dx,y,z+dz):0),z-chunk.originZ+dz,
          ...uvs[j],.5+.5*flowX,falling?0:1,.5+.5*flowZ,faceIndex===4&&!falling?shoreClearance(x+dx,y,z+dz):0,faceIndex+15*128);
      }
    }
  }
  const bounds=yield* meshBounds(liquid);
  const quads=indexed?liquid.length/40:0;
  chunk.waterIndex=quads&&quads<=MAX_WATER_QUADS?ensureWaterIndices(quads):null;
  chunk.waterCount=indexed?quads*6:liquid.length/10;chunk.waterPlanes=planes;chunk.waterBounds=bounds;
  if(liquid.length){chunk.waterBuffer??=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,chunk.waterBuffer);
    const data=new Float32Array(liquid);uploadChunkData(indexed&&!chunk.waterIndex?expandWaterQuads(data):data);}
  else if(chunk.waterBuffer){releaseWorldBuffer(chunk.waterBuffer);chunk.waterBuffer=null;}
  chunk.liquidDirty=false;world.syncMeshDirty(chunk);
  if(!chunk.meshReady&&!chunk.dirty){chunk.meshReady=true;meshRevision++;}
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function normalize3(value) {
  const length = Math.hypot(value[0], value[1], value[2]) || 1;
  return [value[0] / length, value[1] / length, value[2] / length];
}
function cross3(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function dot3(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }

function lookAt(eye,center,up,yaw=0){return cameraLookAt(eye,center,up,yaw);}

const FULL_CAMERA_BOX=[0,0,0,1,1,1];
function cameraBoundsAt(x,y,z,skipRig=false){
  const hit=getBlock(x,y,z);
  if(solidBlock(hit))return isBuildingFixture(hit.type)?placedFixtureBoxes(x,y,z,hit.type):buildingShape(hit.type)?buildingHitboxes(hit.type):BLOCK_BY_ID.get(hit.type)?.partial?placedFurnitureBounds(x,y,z,hit.type)??FULL_CAMERA_BOX:FULL_CAMERA_BOX;
  const v=platformDemo;
  if(!v||skipRig)return null;
  if(v.assembled)return null; // Exact transformed boxes are traced separately.
  if(x+1<=v.x-HALF_X||x>=v.x+HALF_X||z+1<=v.z-HALF_Z||z>=v.z+HALF_Z||y+1<=v.y-DECK_DEPTH||y>=v.y+BUILD_HEIGHT)return null;
  const clip=b=>{
    const [lx,ly,lz,hx,hy,hz]=[Math.max(0,b[0]-x),Math.max(0,b[1]-y),Math.max(0,b[2]-z),
      Math.min(1,b[3]-x),Math.min(1,b[4]-y),Math.min(1,b[5]-z)];
    return lx<hx&&ly<hy&&lz<hz?[lx,ly,lz,hx,hy,hz]:null;
  };
  let best=clip([v.x-HALF_X,v.y-DECK_DEPTH,v.z-HALF_Z,v.x+HALF_X,v.y,v.z+HALF_Z]);
  for(const b of v.blocks.values()){
    const clipped=clip(platformBox(v,b));
    if(clipped)best=best?best.map((n,i)=>i<3?Math.min(n,clipped[i]):Math.max(n,clipped[i])):clipped;
  }
  return best;
}
function sceneCameraClearance(origin,dir,reach,padding){
  const distance=cameraClearance(origin,dir,reach,padding,cameraBoundsAt);
  const v=platformDemo;
  return v?.assembled?vehicleCameraClearance(v,origin,dir,distance,Math.min(.08,padding)):distance;
}
const nearPlayerMouth=distance=>portalIndex.size&&localPortals()&&!platformDemo?.pilot&&!debugFlight&&!rigPick?
  portalMouthNear(portalIndex,[player.x,player.y,player.z],player.sneaking||player.gliding?SNEAK_HEIGHT:PLAYER_HEIGHT,distance):null;
function firstPersonEye(){
  // Minecraft-like optical pivot: yaw and pitch rotate the camera in place.
  return [player.x,player.y+player.eyeHeight,player.z];
}
function firstPersonView(){
  const eye=firstPersonEye(),front=[Math.sin(player.yaw),0,-Math.cos(player.yaw)];
  // The former forward offset survives only as a virtual wall-contact probe
  // for the existing body-occlusion rule and Void Swimmer. Never move the eye.
  const reach=player.gliding?.10:.245+.21*easing((-player.pitch-.64)/.78);
  const distance=sceneCameraClearance(eye,front,reach,.145);
  return {eye,distance,bodyOffset:[-distance*front[0],-distance*front[2]],attempt:eye.map((n,i)=>n+reach*front[i])};
}
function targetEye(){
  return viewMode&&orbitDistance>=.62?[player.x,player.y+player.eyeHeight-(EYE_HEIGHT-1.25),player.z]:firstPersonEye();
}
function cameraDirection() {
  const cp = Math.cos(player.pitch);
  return [Math.sin(player.yaw) * cp, Math.sin(player.pitch), -Math.cos(player.yaw) * cp];
}

const fullFenceNeighbor=id=>{const m=BLOCK_BY_ID.get(id);return !!m&&!m.partial&&!m.plant&&!m.fluid;};
const localFenceMask=(x,y,z,id,read=world.getMeshType)=>isConnectedFixture(id)?fenceMask(x,y,z,read,fullFenceNeighbor):0;
const placedFixtureBoxes=(x,y,z,id,physics=false,read=world.getMeshType)=>fixtureHitboxes(id,localFenceMask(x,y,z,id,read),physics);
const placedFurnitureBounds=(x,y,z,id)=>worldFurnitureBounds(id,isChest(id)?chestJoinMask(x,y,z,id,world.getMeshType):localFenceMask(x,y,z,id));
const RIG_BATCH_TYPES=new Set(['stone','cobble','oak_planks','dirt','blackstone','deep_rock','sand']);
let rigBatch=null;
function rigBatchVisible(v){
  const clear=()=>{if(rigBatch){for(let i=0,n=gl.getParameter(gl.MAX_VERTEX_ATTRIBS);i<n;i++)gl.disableVertexAttribArray(i);for(const [,mesh] of rigBatch.meshes)rigBatch.renderer.freeBaked(mesh);}rigBatch=null;};
  if(!v?.assembled||!heldRenderer||v.blocks.size<96){clear();return null;}
  if(rigBatch?.rig===v&&rigBatch.index===v.collisionIndex&&rigBatch.atlas===atlasTexture&&rigBatch.renderer===heldRenderer)return rigBatch;
  clear();
  const opaque=new Set();
  for(const cell of v.blocks.values()){
    if(!RIG_BATCH_TYPES.has(cell.id)||cell.dir||customAssetModels.has(cell.id)||cell.bounds.some((n,i)=>n!==Number(i>2)))continue;
    if(FACE_LIST.some(face=>!opaqueAtlasTiles.has(textureForFace(cell.id,face.name))))continue;
    opaque.add(cell);
  }
  const others=[],groups=new Map(),coord=new Map();
  for(const cell of opaque)coord.set(platformKey(cell.x,cell.y,cell.z),cell);
  for(const cell of v.blocks.values()){
    if(!opaque.has(cell)){others.push(cell);continue;}
    const {x,y,z,id}=cell,data=groups.get(id)??[];
    if(!groups.has(id))groups.set(id,data);
    for(const face of FACE_LIST){
      const [dx,dy,dz]=face.delta;
      if(coord.has(platformKey(x+dx,y+dy,z+dz)))continue;
      const [u0,v0,u1,v1]=tileCoordinates(textureForFace(id,face.name)),uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
      for(const i of [0,1,2,0,2,3]){
        const [a,b,c]=face.corners[i];
        data.push(x+a,y+b,z+c,...uv[i],face.shade);
      }
    }
  }
  const meshes=[...groups].filter(([,data])=>data.length).map(([id,data])=>[id,heldRenderer.bake(id,data)]);
  rigBatch={rig:v,index:v.collisionIndex,atlas:atlasTexture,renderer:heldRenderer,others,meshes};return rigBatch;
}
function rigBatchMatrix(v,ox,oz){
  const p=vehicleOrigin(v,0,0,0);
  const axes=[[1,0,0],[0,1,0],[0,0,1]].flatMap(q=>[...vehicleOrigin(v,...q).map((n,i)=>n-p[i]),0]);
  return new Float32Array([...axes,p[0]-ox,p[1],p[2]-oz,1]);
}
function currentVehicleSweep(v,now){
  if(!v?.assembled)return null;
  const job=pendingVehicleJump??observedVehicleJump;
  if(job?.rig===v){
    if(job.holding)return vehicleWarpGate(v,0);
    if(!job.sweepAt)return vehicleWarpGate(v,job.until-now);
    return vehicleWarpSweep(v,(now-job.sweepAt)/WARP_DEPARTURE_MS,false);
  }
  if(vehicleArrivalFx?.rig!==v||vehicleArrivalFx.paired||now>=vehicleArrivalFx.until)return null;
  // Reduced Motion still suppresses flashes; the world-space gate stays continuous.
  return vehicleWarpSweep(v,1-(vehicleArrivalFx.until-now)/WARP_REVEAL_MS,true);
}
// Both gates use one clock and opposite fragment masks. The destination is
// strictly render-only until the authoritative hull and riders are relocated.
function currentWarpDestination(v,now){
  const job=pendingVehicleJump??observedVehicleJump;
  if(!v||job?.rig!==v||!job.preview||job.holding)return null;
  const pose=job.preview;
  if(!job.sweepAt)return {pose,sweep:vehicleWarpGate(pose,job.until-now)};
  return {pose,sweep:vehicleWarpSweep(pose,(now-job.sweepAt)/WARP_DEPARTURE_MS,true)};
}
function warpAvatarVisual(v,sweep,id,a,now){
  if(!sweep||sweep.clip===false){
    const arrival=vehicleArrivalFx;
    if(arrival?.rig===v&&arrival.paired&&now<arrival.until&&arrival.crew.has(id)){
      if(distanceFromRig(v,a)>WARP_MAX_SEPARATION)return {hidden:true};
      return {tint:.85*Math.max(0,(arrival.until-now-WARP_REVEAL_MS+650)/650)};
    }
    return null;
  }
  const job=sweep.arriving?vehicleArrivalFx:(pendingVehicleJump??observedVehicleJump);
  if(!job?.crew?.has(id))return null;
  const distance=distanceFromRig(v,a);
  // A later guest snapshot may still be at the old location for a few frames.
  if(distance>WARP_MAX_SEPARATION)return sweep.arriving?{hidden:true}:null;
  const pos=vehicleLocal(v,a.x,a.y+.7,a.z);
  const offset=(pos[sweep.axis]-sweep.plane)*sweep.sign;
  const visible=sweep.arriving?offset>0:offset<=0;
  const time=sweep.arriving?(job.until-now)/WARP_REVEAL_MS:1;
  return {hidden:!visible,tint:sweep.arriving?.32+.64*time:.48+.50*Math.max(0,1-Math.abs(offset)/4)};
}
function vehicleClipPlane(v,sweep,ox,oz){
  if(!sweep||sweep.clip===false)return null;
  const local=[0,0,0],other=[0,0,0];local[sweep.axis]=sweep.plane;
  other[sweep.axis]=sweep.plane+sweep.sign*(sweep.arriving?-1:1);
  const p=vehicleOrigin(v,...local),q=vehicleOrigin(v,...other);
  const n=q.map((x,i)=>x-p[i]);return [n[0],n[1],n[2],-(n[0]*(p[0]-ox)+n[1]*p[1]+n[2]*(p[2]-oz))];
}
function paintVehicle(v,ox,oz,draw,batch=null){
  const now=performance.now();
  if(batch?.meshes.length){const pose=rigBatchMatrix(v,ox,oz);for(const [id,mesh] of batch.meshes)draw(id,pose,null,mesh);}
  (v.assembled?drawVehicle:drawPlatform)(v,ox,oz,(id,pose,cell)=>{
    if(!cell||!isChest(id)||cubeVisualIds.has('chest')||customAssetModels.has('chest')){draw(id,pose,cell);return;}
    const mask=v.assembled?
      chestArtMask(cell.x,cell.y,cell.z,cell.id,(x,y,z)=>vehicleCellType(v,x,y,z)):cell.chestMask??0;
    const closed=mask?chestRenderKey('closed',mask):id;
    const row=chestLids.get('vehicle/'+platformKey(cell.x,cell.y,cell.z));
    if(row?.vessel!==v||row.id!==cell.id){draw(closed,pose,cell);return;}
    const fraction=chestLidFraction(row,now);
    if(fraction<=0){draw(closed,pose,cell);return;}
    const parts=builtInChestParts(mask);
    draw(chestRenderKey('body',mask),pose,cell);
    draw(chestRenderKey('lid',mask),chestLidMatrix(pose,fraction,parts.hingeY),cell);
  },batch?.others);
}
function hasMiningCrackOverlay(target,id){
  return showsMiningCracks(BLOCK_BY_ID.get(id),target.cell?.bounds??target.bounds,
    !!target.pebble||!!target.cell?.locked||customAssetModels.has(id)&&!cubeVisualIds.has(id));
}
function drawMiningCracks(projection,view,originX,originZ,portal=null){
  if(!digCracks.size)return;
  const now=performance.now(),positions=[];
  for(const [key,row] of digCracks){
    const {target:t,block,ratio}=row,c=t.cell,v=t.platform;
    if(now>=row.until){digCracks.delete(key);continue;}
    if((t.portal??null)!==portal)continue;
    const alive=c?v===platformDemo&&v.blocks.get(platformKey(c.x,c.y,c.z))===c
      :getBlock(t.x,t.y,t.z)?.type===block;
    if(!alive||now>=row.until||!hasMiningCrackOverlay(t,block)){digCracks.delete(key);continue;}
    const base=c?[c.x,c.y,c.z]:[t.x,t.y,t.z];
    const emit=(axis,side,u,w)=>{
      const q=base.slice(),a=(axis+1)%3,b=(axis+2)%3;
      q[axis]+=side?1.0015:-.0015;
      // Flip alternate faces so the same sprite does not read as a stencil cube.
      q[a]+=(side?u:CRACK_GRID-u)/CRACK_GRID;
      q[b]+=w/CRACK_GRID;
      const pt=v?.assembled?vehicleOrigin(v,...q):q;
      positions.push(pt[0]-originX,pt[1],pt[2]-originZ);
    };
    const rows=miningCrackRows(ratio);
    for(let axis=0;axis<3;axis++)for(let side=0;side<2;side++)
      for(const [x,y,X,Y] of rows){
        emit(axis,side,x,y);emit(axis,side,X,y);emit(axis,side,x,Y);
        emit(axis,side,x,Y);emit(axis,side,X,y);emit(axis,side,X,Y);
      }
  }
  if(!positions.length)return;
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,outlineBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.DYNAMIC_DRAW);
  const at=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  // Multiply the pixels already rendered by the block, preserving its texture and lighting.
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),.59,.59,.59);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),1);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.DST_COLOR,gl.ZERO,gl.ZERO,gl.ONE);
  gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,positions.length/3);gl.depthMask(true);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.BLEND);gl.disableVertexAttribArray(at);
}
const noCraftLinks=Object.freeze([]);
const craftGroundOffsets=[0,1,-1,2,-2,3,-3,4,-4,5,-5];
function craftRingGround(x,z,tableY){
  const ix=Math.floor(x),iz=Math.floor(z);
  if(!world.loaded(ix,iz))return null;
  const base=tableY-1;
  for(const dy of craftGroundOffsets){
    const y=base+dy,id=world.getMeshType(ix,y,iz),above=world.getMeshType(ix,y+1,iz);
    if(!id||!solidBlock({type:id})||above&&solidBlock({type:above}))continue;
    if(BLOCK_BY_ID.get(id)?.partial){
      const bounds=placedFurnitureBounds(ix,y,iz,id);
      if(!bounds||x-ix<bounds[0]||x-ix>bounds[3]||z-iz<bounds[2]||z-iz>bounds[5])continue;
      return y+bounds[4];
    }
    return y+1;
  }
  return null;
}
function drawOutline(target, projection, view, originX, originZ, opacity=1,color=[.96,1,.82]) {
  if (!target||opacity<=.001) return;
  const type=target.type??getBlock(target.x,target.y,target.z)?.type,material=BLOCK_BY_ID.get(type),plant=material?.plant;
  const inset=plant ? .15:0;
  let b=target.bounds??target.pebble?.bounds??(material?.partial?placedFurnitureBounds(target.x,target.y,target.z,type):null)??[inset,0,inset,1-inset,plant??1,1-inset];
  if(isChest(type)&&!target.platform){
    const {x,y,z}=target;
    const members=chestMembers(x,y,z,world.getMeshType);
    if(members.length>1){
      b=[...b];
      for(const [cx,cy,cz] of members){
        const member=placedFurnitureBounds(cx,cy,cz,world.getMeshType(cx,cy,cz));
        b[0]=Math.min(b[0],cx-x+member[0]);b[2]=Math.min(b[2],cz-z+member[2]);
        b[3]=Math.max(b[3],cx-x+member[3]);b[5]=Math.max(b[5],cz-z+member[5]);
      }
    }
  }
  const x=target.x-originX+b[0]-.002,y=target.y+b[1]-.002,z=target.z-originZ+b[2]-.002;
  const x1=target.x-originX+b[3]+.002,y1=target.y+b[4]+.002,z1=target.z-originZ+b[5]+.002;
  const points = [
    [x,y,z],[x1,y,z], [x1,y,z],[x1,y,z1], [x1,y,z1],[x,y,z1], [x,y,z1],[x,y,z],
    [x,y1,z],[x1,y1,z], [x1,y1,z],[x1,y1,z1], [x1,y1,z1],[x,y1,z1], [x,y1,z1],[x,y1,z],
    [x,y,z],[x,y1,z], [x1,y,z],[x1,y1,z], [x1,y,z1],[x1,y1,z1], [x,y,z1],[x,y1,z1],
  ];
  gl.useProgram(lineProgram);
  gl.bindBuffer(gl.ARRAY_BUFFER, outlineBuffer);
  if(target.pebble){
    const tx=target.x-originX,tz=target.z-originZ;
    for(const v of points){
      const [x,z]=rotatePebbleXZ(target.pebble,v[0]-tx,v[2]-tz);
      v[0]=tx+x;v[2]=tz+z;
    }
  }
  if(target.platform?.assembled)for(const p of points){
    const rig=target.platform,cell=target.cell;
    const [x,y,z]=vehicleOrigin(rig,cell.x+p[0]+originX-target.x,cell.y+p[1]-target.y,cell.z+p[2]+originZ-target.z);
    p[0]=x-originX;p[1]=y;p[2]=z-originZ;
  }
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points.flat()), gl.DYNAMIC_DRAW);
  const position = gl.getAttribLocation(lineProgram, 'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram, 'uProjection'), false, projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram, 'uView'), false, view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),...color);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),opacity);
  if(opacity<1){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);}
  gl.lineWidth(1.5);
  gl.drawArrays(gl.LINES, 0, points.length);
  if(opacity<1)gl.disable(gl.BLEND);
}



const oreSense=createOreSense(id=>miningOres.has(id),(x,y,z)=>getBlock(x,y,z)?.type);
function drawOreSense(projection,view,ox,oz){
  if(!oreSenseBuffer||!started||!playing||!hudVisible||debugFlight||isDead()||!skill('ore_satchel'))return;
  const points=oreSense.update(player.x,player.y+.9,player.z,worldTime,activeWorld?.id??'default');
  if(!points.length)return;
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,oreSenseBuffer);
  const key=oreSense.version+'/'+ox+'/'+oz;
  if(oreSenseDrawKey!==key){
    gl.bufferData(gl.ARRAY_BUFFER,oreWireVertices(points,ox,oz),gl.DYNAMIC_DRAW);oreSenseDrawKey=key;
  }
  const position=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),.39,1,.81);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),.70);
  // Only this wire pass ignores depth. No terrain, lighting or mining rules change.
  const depth=gl.isEnabled(gl.DEPTH_TEST),blend=gl.isEnabled(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.lineWidth(1);gl.drawArrays(gl.LINES,0,points.length*24);
  if(depth)gl.enable(gl.DEPTH_TEST);if(!blend)gl.disable(gl.BLEND);
}

let routeHint=null,routeHintAt=0,routeHintVersion=-1;
function routeHintSurface(eye,direction,projection,goal){
  const read=(x,y,z)=>{
    if(!world.loaded(x,z))return null;
    const b=getBlock(x,y,z),m=BLOCK_BY_ID.get(b?.type);
    return b&&!m?.plant&&!m?.rock&&!m?.fluid&&!doorIsOpen(b.type)&&(solidBlock(b)||m?.partial)?b:null;
  };
  return nearestGuideSurface(eye,direction,1/projection[0],1/projection[5],ray=>{
    const block=castBlockRay(72,eye,ray,read);
    if(!block?.previous)return null;
    const {x,y,z,previous,distance}=block;
    const base=[x,y,z],type=read(x,y,z)?.type;
    if(!type)return null;
    const local=placedFurnitureBounds(x,y,z,type)??[0,0,0,1,1,1];
    const normal=[previous.x-x,previous.y-y,previous.z-z];
    return {normal,distance,point:eye.map((n,i)=>n+ray[i]*distance),bounds:local.map((v,i)=>v+base[i%3])};
  },goal);
}
function drawNavigation(projection,view,ox,oz,eye,direction){
  const route=waypointRoute;
  const pin=currentNavigationPin();
  if(!pin||route.status==='arrived'&&!pin.liveCenter||!routeBuffer)return;
  const walk=route.index+1<route.path.length;
  const [x,y,z]=pinCenter(pin),goal=[x,pin.liveCenter?y-.5:pin.y??player.y,z];
  paintRouteCompass(routeCompass,view,[goal[0]-ox,goal[1]+.5,goal[2]-oz]);
  if(!walk){
    const now=performance.now();
    if(routeHintVersion!==route.version||now>=routeHintAt){
      routeHintVersion=route.version;routeHintAt=now+150;
      const hit=routeHintSurface(eye,direction,projection,goal);
      routeHint=hit?surfaceSpot(hit):null;
    }
    if(!routeHint?.length)return;
  }
  const key=(walk?'path/'+route.version:'spot/'+routeHintAt)+'/'+ox+'/'+oz;
  let verts;
  gl.useProgram(lineProgram);
  gl.bindBuffer(gl.ARRAY_BUFFER,routeBuffer);
  if(routeDrawKey!==key){
    routeDrawKey=key;
    const pin=route.mark,block=walk&&route.status==='ready'&&Number.isInteger(pin.y)?getBlock(pin.x,pin.y,pin.z):null;
    const end=block?{x:pin.x,y:pin.y,z:pin.z,bounds:placedFurnitureBounds(pin.x,pin.y,pin.z,block.type)??[0,0,0,1,1,1]}:null;
    verts=Float32Array.from(walk?routeRibbon(route.path,route.index,end):routeHint,
      (v,i)=>i%3===0?v-ox:i%3===2?v-oz:v);
    gl.bufferData(gl.ARRAY_BUFFER,verts,gl.DYNAMIC_DRAW);
    routeDrawCount=verts.length/3;
  }
  const position=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),...(walk?[.37,1,.77]:[1,.78,.36]));
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),1);
  const cull=gl.isEnabled(gl.CULL_FACE);
  if(cull)gl.disable(gl.CULL_FACE);
  gl.drawArrays(gl.TRIANGLES,0,routeDrawCount);
  if(cull)gl.enable(gl.CULL_FACE);
}


const torchData=new Float32Array(12);
let nightHandSources=[];
function handLightSources(){
  if(!started||debugFlight)return [];
  const sources=[];
  const yaw=player.facingYaw??player.yaw;
  for(const [id,side] of [[emptyHand?null:selectedItem(),1],[offhandItem(),-1]]){
    if(!isLightEmitter(id))continue;
    sources.push({x:player.x+Math.cos(yaw)*side*.27,y:player.y+player.eyeHeight*.82,z:player.z-Math.sin(yaw)*side*.27,strength:.94});
  }
  return sources;
}
function rigLightSources(v=platformDemo){
  if(!v?.assembled||!v.lights?.length)return [];
  return v.lights.map(b=>{
    const [x,y,z]=vehicleLightOrigin(v,b);
    return {x,y,z,strength:b.emitterStrength};
  });
}
function movingTorchUniform(ox,oz,darkWave=null){
  torchData.fill(0);
  if(!started||debugFlight)return torchData;
  let next=0;
  for(const lamp of handLightSources()){
    const strength=lamp.strength*(1-caveBlackoutAt(darkWave,lamp.x,lamp.y,lamp.z));
    if(strength>0){torchData.set([lamp.x-ox,lamp.y,lamp.z-oz,strength],next);next+=4;}
  }
  const nearby=rigLightSources().map(t=>({t,d:(t.x-player.x)**2+(t.y-player.y)**2+(t.z-player.z)**2}))
    .filter(row=>row.d<24*24).sort((a,b)=>a.d-b.d);
  for(const {t} of nearby){
    if(next>=torchData.length)break;
    const strength=t.strength*(1-caveBlackoutAt(darkWave,t.x,t.y,t.z));
    if(strength>0){torchData.set([t.x-ox,t.y,t.z-oz,strength],next);next+=4;}
  }
  if(next<torchData.length&&!roomWorld&&playerNpcs.length){
    // Share the existing three-light uniform. One helper at most, after player and vehicle lamps.
    const now=performance.now(),lamp=chooseCompanionLamp(playerNpcs,player,m=>{
      if(!world.loaded(Math.floor(m.x),Math.floor(m.z))||ambientWaterAt(m.x,m.y+.86,m.z))return false;
      let row=m.lampSight;
      if(!row||now>=row.until||Math.hypot(m.x-row.x,m.y-row.y,m.z-row.z,player.x-row.px,player.y-row.py,player.z-row.pz)>.85){
        row=m.lampSight={x:m.x,y:m.y,z:m.z,px:player.x,py:player.y,pz:player.z,until:now+150,
          sees:mobSight(player.x,player.y+player.eyeHeight,player.z,m.x,m.y+1.05,m.z)};
      }
      return row.sees;
    });
    if(lamp){
      const strength=lamp.strength*(1-caveBlackoutAt(darkWave,lamp.x,lamp.y,lamp.z));
      if(strength>0){torchData.set([lamp.x-ox,lamp.y,lamp.z-oz,strength],next);next+=4;}
    }
  }
  if(mode!=='survival')return torchData;
  const nearest=[];
  for(const item of drops.items){
    if(!isLightEmitter(item.id))continue;
    const d=(item.x-player.x)**2+(item.z-player.z)**2+(item.y-player.y)**2;
    if(d<196)nearest.push({item,d});
  }
  nearest.sort((a,b)=>a.d-b.d);
  for(const {item} of nearest){
    if(next>=12)break;
    const strength=.68*(1-caveBlackoutAt(darkWave,item.x,item.y+.32,item.z));
    if(strength>0){torchData.set([item.x-ox,item.y+.32,item.z-oz,strength],next);next+=4;}
  }
  return torchData;
}

function avatarTorchLights(actor,moving,ox,oz,held=null,placed=null){
  if(!started||debugFlight)return NO_ACTOR_LIGHTS;
  placed??=world.lightsNear(chunkCoord(actor.x),chunkCoord(actor.z)).map(t=>({...t,strength:emitterLevel(t.type)/15}));
  return nearbyActorLights(actor,placed,moving,ox,oz,(light,x,y,z)=>
    !actorLightSight(light,x,y,z),held);
}
const actorLightRegions=new Map();
const skyCoverType=id=>actorSkyOpaque(id)||!!foliageKind(id);
function sceneSkylight(opaque,ox,oz,paged=false,denseColumns=false){
  return buildSkylight(opaque,(x,z)=>world.roofY(x,z,actorSkyOpaque),ox,oz,{
    top:(x,z)=>world.roofY(x,z,skyCoverType),ground:groundHeight
  },{paged,denseColumns});
}
const actorSkyOpaque=type=>{const m=BLOCK_BY_ID.get(type);return !!type&&!m?.cutout&&!m?.plant&&!m?.fluid&&!m?.partial;};
const cpmMeterRegions=new WeakMap(),cpmRigMeterRegions=new WeakMap();
function sceneActorRegion(cx,cz,now){
  const id=cx+','+cz;
  let region=actorLightRegions.get(id);
  if(!region||region.expires<now){
    const sources=world.lightsNear(cx,cz),placed=sources.map(t=>({...t,strength:emitterLevel(t.type)/15}));
    const sky=sceneSkylight((x,y,z)=>actorSkyOpaque(world.getMeshType(x,y,z)),cx*CHUNK_SIZE,cz*CHUNK_SIZE);
    actorLightRegions.delete(id);actorLightRegions.set(id,region={placed,sky,expires:now+1800});
    if(actorLightRegions.size>24)actorLightRegions.delete(actorLightRegions.keys().next().value);
  }
  return region;
}
function readCpmWorldLight(actor,visualSky){
  const x=Math.floor(actor.x),y=Math.floor(actor.y+.05),z=Math.floor(actor.z);
  const region=sceneActorRegion(chunkCoord(x),chunkCoord(z),performance.now());
  let cache=cpmMeterRegions.get(region);
  if(!cache){cache=new Map();cpmMeterRegions.set(region,cache);}
  const cell=x+','+y+','+z;
  let channels=cache.get(cell);
  if(!channels){
    const opaque=(x,y,z)=>actorSkyOpaque(world.getMeshType(x,y,z));
    const rawSky=region.sky(x,y,z);
    const block=cpmVoxelBlockLight(x,y,z,region.placed.map(s=>({...s,level:emitterLevel(s.type)})),opaque);
    if(cache.size>=128)cache.delete(cache.keys().next().value);
    cache.set(cell,channels={rawSky,block});
  }
  let {rawSky,block}=channels;
  const rig=platformDemo;
  if(rig?.assembled&&rig.collisionIndex){
    const p=vehicleLocal(rig,actor.x,actor.y+.05,actor.z).map(Math.floor);
    const [a,b,c]=p,e=rig.extent;
    if(p.every((n,i)=>n>=e[i]&&n<e[i+3])){
      let box=cpmRigMeterRegions.get(rig.collisionIndex);
      if(!box){
        box={cells:new Map(),levels:rig.lights.map(l=>({x:l.x,y:l.y,z:l.z,level:Math.round(l.emitterStrength*15)}))};
        cpmRigMeterRegions.set(rig.collisionIndex,box);
      }
      const k=p.join(',');
      let sample=box.cells.get(k);
      if(!sample){
        const solid=(x,y,z)=>actorSkyOpaque(vehicleCellType(rig,x,y,z));
        const top=(x,z)=>{for(let j=Math.ceil(e[4])-1;j>=Math.floor(e[1]);j--)if(solid(x,j,z))return j;return Math.floor(e[1])-1;};
        const sky=buildSkylight(solid,top,a,c)(a,b,c);
        sample={sky,block:cpmVoxelBlockLight(a,b,c,box.levels,solid)};
        if(box.cells.size>=128)box.cells.delete(box.cells.keys().next().value);
        box.cells.set(k,sample);
      }
      rawSky=Math.min(rawSky,sample.sky);block=Math.max(block,sample.block);
    }
  }
  return cpmLightChannels(rawSky,block,visualSky?.direct??1);
}
function paintCpmLightMeter(light){
  const value=light?light.value+' / 15':'– / 15',info=light?'Sky '+light.sky+' · Block '+light.block:'Enter a world to measure';
  if(cpmLightOutput.value!==value)cpmLightOutput.value=value;
  if(cpmLightChannelsOutput.textContent!==info)cpmLightChannelsOutput.textContent=info;
}
function createSceneLightProbe(moving,ox,oz,mood,direct){
  const now=performance.now(),actorDaylight=new Float32Array([...mood,direct]);
  const realtime=lightingEnabled&&!!sunShadow;
  return (actor,height=null,held=null,playerAvatar=false)=>{
    const eyeHeight=height??(actor.gliding?.8:actor.sneaking?.95:1.05);
    const region=sceneActorRegion(chunkCoord(actor.x),chunkCoord(actor.z),now);
    const x=Math.floor(actor.x),z=Math.floor(actor.z);
    const roofReadable=playerAvatar&&realtime&&world.roofY(x,z,actorSkyOpaque)>=Math.floor(actor.y+.05);
    const factor=avatarSkylightFactor(region.sky(x,Math.floor(actor.y+eyeHeight),z),roofReadable);
    return {
      roofReadable,ambientLight:[mood[0]*factor,mood[1]*factor,mood[2]*factor],actorDaylight,
      pointLights:avatarTorchLights({...actor,lightHeight:eyeHeight},moving,ox,oz,held,region.placed),
    };
  };
}
function reflectionPlane(chunks,eye,direction){
  if(direction[1]>.66)return null;
  const votes=new Map();
  for(const c of chunks){
    if(!c.waterPlanes?.size)continue;
    const dx=c.originX+8-eye[0],dz=c.originZ+8-eye[2],d=Math.hypot(dx,dz);
    if(d>56||d>18&&dx*direction[0]+dz*direction[2]<-7)continue;
    for(const [y,n] of c.waterPlanes){
      if(eye[1]<y+.035||eye[1]-y>73)continue;
      votes.set(y,(votes.get(y)??0)+n/(1+d*.042));
    }
  }
  let plane=null,best=2;
  for(const [y,score] of votes)if(score>best){best=score;plane=y;}
  return plane;
}

const caveShadeRoutes=new WeakMap();
function caveShadeRoute(site){
  if(!caveShadeRoutes.has(site)){
    caveShadeRoutes.set(site,buildCaveShadeRoute(site,(x,y,z)=>solidBlock(world.getMeshBlock(x,y,z))));
  }
  return caveShadeRoutes.get(site);
}
function caveWaveAt(x,y,z){
  return started&&mode==='survival'&&!debugFlight&&gameOptions.values.nightCreatures&&y<terrainHeight(Math.floor(x),Math.floor(z),profile)-4?
    nearCaveBlackout(liminalPlanner.hallSite,CAVE_HALL_CELL,profile,[x,y,z],worldTime,reducedDamageMotion.matches,caveShadeRoute):null;
}
function paintShadeExposure(visible=started&&!isDead()){
  const opacity=visible?shadeExposure.edge:0;
  shadeEdge.style.opacity=opacity;
  shadeStatus.hidden=!visible||!hudVisible||!shadeExposure.hidden&&(!shadeExposure.exposed||shadeExposure.grace>0);
  if(!shadeStatus.hidden){
    const label=shadeExposure.carry>0?'SHADOW VEIL':shadeExposure.hidden?'HIDDEN IN SHADOW':'SHADOW BURN';
    if(shadeStatus.textContent!==label)shadeStatus.textContent=label;
    shadeStatus.classList.toggle('safe',shadeExposure.hidden);
  }
}
function resetShadeExposure(){shadeExposure.reset();shadeEcho=null;paintShadeExposure(false);}
function stepShadeExposure(dt){
  const {x,y,z}=player;
  const shade=caveBlackoutAt(caveWaveAt(x,y+.95,z),x,y+.95,z);
  const damage=shadeExposure.step(dt,shade,player.sneaking);
  shadeEcho=shadeExposure.carry>0?Math.min(1,shadeExposure.carry/.65):null;
  paintShadeExposure();
  if(damage)hurtSurvival(damage,'shade');
}
function dropAtCursor(event){
  if(!dropScreenCamera)return null;
  const rect=canvas.getBoundingClientRect(),u=(event.clientX-rect.left)/rect.width,v=(event.clientY-rect.top)/rect.height;
  if(u<0||u>1||v<0||v>1)return null;
  const {eye,view,projection}=dropScreenCamera;
  const x=(2*u-1)/projection[0],y=(1-2*v)/projection[5],n=Math.hypot(x,y,1);
  const dir=[(view[0]*x+view[1]*y-view[2])/n,(view[4]*x+view[5]*y-view[6])/n,(view[8]*x+view[9]*y-view[10])/n];
  const depth=CLICK_PICKUP_RADIUS+(viewMode?orbitDistance:0)+.45;
  const block=castBlockRay(depth,eye,dir);
  return drops.target(eye,dir,player,Math.min(depth,block?.distance??Infinity));
}
// These are render-only transfers. They never enter pickup, merge or save lists.
const chestFlights=[],chestNotices=[],chestTransferBadges=new Set(),CHEST_NOTICE_MS=5000;
function clearChestTransferBadges(){for(const finish of chestTransferBadges)finish();}
function pruneChestFlights(now){
  for(let i=chestFlights.length-1;i>=0;i--)if(now>=chestFlights[i].end)chestFlights.splice(i,1);
  for(let i=chestNotices.length-1;i>=0;i--){
    const row=chestNotices[i];
    if(row.end===null){if(ui.inventory.hidden){row.start=now;row.end=now+CHEST_NOTICE_MS;}}
    else if(now>=row.end)chestNotices.splice(i,1);
  }
}
function localChestMove({key,index,id,count,npc},vessel=null){
  const actor=npc==null?player:playerNpcs.find(m=>m.id===npc);
  const cell=vessel?[...vessel.blocks.values()].find(b=>cargoKey(b.x,b.y,b.z)===key):null;
  if(!actor||vessel&&!cell)return;
  chestFlight(actor,vessel,cell?[cell.x,cell.y,cell.z]:key.split(',').map(Number),id,count,index);
}
const chestDeltaColor=deposit=>deposit?'#aaf5b2':'#ffb39e';
const chestDeltaText=(id,count)=> (count>0?'+':'\u2212')+Math.abs(count)+' '+describeItem(id);
function chestFlight(actor,vessel,pos,id,count,index){
  if(!count||!pos||!started)return;
  const now=performance.now(),calm=reducedDamageMotion.matches;
  pruneChestFlights(now);
  const lane=chestFlights.filter(f=>f.actor===actor&&now-f.start<350).length;
  const delay=Math.min(5,lane)*(calm?30:60),duration=calm?420:820,start=now+delay;
  if(chestFlights.length>=48)chestFlights.shift();
  chestFlights.push({actor,vessel,pos,id,count:Math.abs(count),deposit:count>0,start,end:start+duration,duration,calm,lane:lane%3});
  const key=pos.join(','),deposit=count>0;
  let delta=chestNotices.find(n=>n.key===key&&n.vessel===vessel&&n.id===id&&n.deposit===deposit);
  if(!delta){
    if(chestNotices.length>=32)chestNotices.shift();
    delta={key,vessel,pos,id,deposit,count:0};chestNotices.push(delta);
  }
  delta.count+=count;delta.start=now;delta.end=ui.inventory.hidden?now+CHEST_NOTICE_MS:null;delta.calm=calm;
  delta.transferLabel=chestDeltaText(id,delta.count);
  if(actor!==player||ui.inventory.hidden||!(chestSelection||guestStation?.kind==='chest'))return;
  const root=chestSelection?chestPanel:guestStationRoot;
  const bank=root.querySelector(chestSelection?'#chest-storage':'.room-station-slots');
  const pack=root.querySelector(chestSelection?'#chest-pack':'[data-room-slot^="bag:"]')?.getBoundingClientRect();
  if(!bank||!pack?.width)return;
  const area=bank.getBoundingClientRect();
  const slot=root.querySelector(chestSelection?'[data-store-key="chest'+index+'"]':'[data-room-slot="station:'+index+'"]')?.getBoundingClientRect();
  const visible=slot&&slot.top>=area.top&&slot.bottom<=area.bottom;
  const a=visible?[slot.left+slot.width/2,slot.top+slot.height/2]:[area.left+area.width*.5,area.bottom-24];
  const b=[chestSelection?pack.left+pack.width*.5:pack.left+20,pack.top+32];
  const [from,to]=count>0?[b,a]:[a,b],badge=document.createElement('div'),img=makeUiIcon(id);
  badge.className='chest-transfer';badge.setAttribute('aria-hidden','true');
  badge.style.cssText='position:fixed;pointer-events:none;z-index:99999;left:0;top:0';
  img.style.cssText='display:block;width:31px;height:31px;image-rendering:pixelated';
  badge.append(img);
  document.body.append(badge);
  const at=([x,y])=>'translate('+Math.max(90,Math.min(innerWidth-90,x))+'px,'+y+'px) translate(-50%,-50%)';
  const atProgress=u=>at([from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u-(calm?0:18+8*(lane%3))*4*u*(1-u)]);
  const anim=badge.animate([0,.14,.5,.86,1].map(offset=>({offset,transform:atProgress(offset),opacity:offset===0||offset===1?0:1})),{duration,delay,fill:'backwards',easing:'linear'});
  const finish=()=>{
    clearTimeout(cleanup);chestTransferBadges.delete(finish);anim.onfinish=anim.oncancel=null;anim.cancel();badge.remove();
  };
  const cleanup=setTimeout(finish,delay+duration+100);
  if(chestTransferBadges.size>=24)chestTransferBadges.values().next().value();
  chestTransferBadges.add(finish);
  anim.onfinish=anim.oncancel=finish;
}
const dropLabelRoot=document.querySelector('#drop-counts'),dropLabelPool=[];
function projectDrop(x,y,z,view,projection,w,h,margin=0){
  const depth=-(view[2]*x+view[6]*y+view[10]*z+view[14]);if(depth<.075)return null;
  const px=w*(.5+.5*projection[0]*(view[0]*x+view[4]*y+view[8]*z+view[12])/depth);
  const py=h*(.5-.5*projection[5]*(view[1]*x+view[5]*y+view[9]*z+view[13])/depth);
  return px>=-margin&&py>=-margin&&px<=w+margin&&py<=h+margin?[px,py]:null;
}
function updateDropLabel(i,item,x,y,opacity=1){
  let el=dropLabelPool[i];if(!el){el=document.createElement('span');dropLabelPool.push(el);dropLabelRoot.append(el);}
  el.style.opacity=opacity===1?'':String(opacity);
  el.style.color=item.transferLabel?chestDeltaColor(item.deposit):'';
  el.style.fontSize=item.transferLabel?'18px':'';
  el.hidden=false;el.classList.toggle('death-loot',item.death===true);el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
  const value=item.transferLabel??'×'+item.count;
  const iconId=item.transferLabel?item.id:null;
  if(iconId){
    el.style.display='inline-flex';el.style.alignItems='center';el.style.gap='6px';
    if(el.dataset.transferIcon!==iconId){
      const icon=makeUiIcon(iconId);
      icon.style.cssText='width:20px;height:20px;flex:none;image-rendering:pixelated';icon.setAttribute('aria-hidden','true');
      el.replaceChildren(icon,document.createTextNode(value));el.dataset.transferIcon=iconId;
    }else if(el.lastChild.data!==value)el.lastChild.data=value;
  }else{
    el.style.display=el.style.alignItems=el.style.gap='';
    if(el.dataset.transferIcon||el.textContent!==value)el.textContent=value;
    delete el.dataset.transferIcon;
  }
}
let rigAirTexture=null,rigAirCells=null,rigAirMaskInfo=null,renderVehicleLeaks=null;
let waterColumn=null;
function waterOpticalSurface(x,y,z){
  const p=[Math.floor(x),Math.floor(y),Math.floor(z)],key=p.join(",");
  if(waterColumn?.key===key&&waterColumn.until>performance.now())return waterColumn.surface;
  let surface=y+.5;
  for(let i=0;i<100;i++){
    const yy=p[1]+i,h=world.waterSurface(p[0],yy,p[2]);
    if(!h)break;
    surface=yy+h;if(h<.999)break;
  }
  waterColumn={key,surface,until:performance.now()+380};return surface;
}
function bindRigAirMask(v,u,ox,oz){
  const cells=v?.renderVegetationMask??v?.renderLiquidMask;
  if(!cells?.size){gl.uniform4f(u.uRigAirOrigin,0,0,0,0);return;}
  gl.activeTexture(gl.TEXTURE6);
  if(rigAirCells!==cells){
    const coords=[...cells].map(([k,m])=>[...k.split(',').map(Number),m]);
    const min=[0,1,2].map(i=>Math.min(...coords.map(c=>c[i])));
    const size=[0,1,2].map(i=>Math.max(...coords.map(c=>c[i]))-min[i]+1);
    const [w,h,d]=size,rows=Math.ceil(w*h*d/128);
    if(rows>gl.getParameter(gl.MAX_TEXTURE_SIZE)){gl.uniform4f(u.uRigAirOrigin,0,0,0,0);gl.activeTexture(gl.TEXTURE0);return;}
    const data=new Uint8Array(128*rows);
    for(const [x,y,z,m] of coords)data[x-min[0]+w*(y-min[1]+h*(z-min[2]))]=m;
    rigAirTexture??=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,rigAirTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,nativeGL2?gl.R8:gl.LUMINANCE,128,rows,0,nativeGL2?gl.RED:gl.LUMINANCE,gl.UNSIGNED_BYTE,data);
    for(const mode of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,mode,gl.NEAREST);
    for(const mode of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,mode,gl.CLAMP_TO_EDGE);
    rigAirCells=cells;rigAirMaskInfo={min,size,rows};
  }else gl.bindTexture(gl.TEXTURE_2D,rigAirTexture);
  gl.uniform1i(u.uRigAirMask,6);gl.uniform1f(u.uRigAirRows,rigAirMaskInfo.rows);
  gl.uniform3fv(u.uRigAirMin,rigAirMaskInfo.min);gl.uniform3fv(u.uRigAirSize,rigAirMaskInfo.size);
  gl.uniform4f(u.uRigAirOrigin,v.x+.5-ox,v.y,v.z+.5-oz,1);
  const axes=rigAirMaskInfo.axes??=new Float32Array(9),turn=[v.yaw,v.pitch,v.roll,v.divePitch,v.core];
  if(!rigAirMaskInfo.turn||turn.some((n,i)=>n!==rigAirMaskInfo.turn[i])){
    const center=vehicleOrigin(v,.5,0,.5);
    for(const [i,p] of [[1.5,0,.5],[.5,1,.5],[.5,0,1.5]].entries()){
      axes.set(vehicleOrigin(v,...p).map((value,j)=>value-center[j]),i*3);
    }
    rigAirMaskInfo.turn=turn;
  }
  gl.uniformMatrix3fv(u.uRigAirAxes,false,axes);
  gl.activeTexture(gl.TEXTURE0);
}
function roadOrbit(origin,outward,distance,v){
  const ground=(x,y,z)=>cameraBoundsAt(x,y,z,true);
  const room=(dir)=>cameraClearance(origin,dir,distance,.15,ground);
  const rigDistance=dir=>vehicleCameraClearance(v,origin,dir,distance,.08);
  const groundLimit=room(outward),ownLimit=rigDistance(outward);
  if(ownLimit>=Math.min(groundLimit,1.35))return {dir:outward,limit:Math.min(groundLimit,ownLimit)};
  // Raise the orbit arm around our own rig rather than letting it drive
  // straight through the deck and snap to first-person as the frame pitches.
  let best={dir:outward,limit:Math.min(groundLimit,ownLimit)};
  for(const rise of [.16,.40,.68]){
    const n=Math.hypot(outward[0],rise,outward[2]),dir=[outward[0]/n,rise/n,outward[2]/n];
    const limit=Math.min(room(dir),rigDistance(dir));
    if(limit>best.limit)best={dir,limit};
    if(limit>=distance-.01)break;
  }
  return best;
}
function drawScene(cameraDt = 0) {

  if (!gl || !voxelProgram) return;
  // Deleting an input buffer clears that attribute's pointer, not its enabled bit.
  // Reset before sky/shadow programs draw with fewer attributes than terrain.
  if(vertexBindingsStale){
    for(let i=0;i<terrainSubmission.maxAttribs;i++)gl.disableVertexAttribArray(i);
    vertexBindingsStale=false;
  }
  const width = Math.max(1, canvas.clientWidth);
  const height = Math.max(1, canvas.clientHeight);
  const {pixelWidth,pixelHeight,scale}=renderPixelSize(width,height,window.devicePixelRatio,gameOptions.values.renderScale,dynamicResolution.percent);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    gl.viewport(0, 0, pixelWidth, pixelHeight);
  }

  const activeHelm=started&&!debugFlight&&platformDemo?.assembled&&platformDemo.pilot?platformDemo:null;
  if(helmCamera?.rig!==activeHelm)helmCamera=null;
  const actionOrbit=actionStyle()&&viewMode!==0&&!rigOnDeck(platformDemo,player);
  const helmExternal=!!activeHelm&&(viewMode!==0||helmCamera?.forced);
  let bodyFirstPerson=started&&viewMode===0&&!debugFlight&&!rigPick&&!helmExternal,eyeClamped=false,orbitThrough=false,firstAttempt=null,firstBodyOffset=null;
  const portalMouth=started&&!helmExternal?nearPlayerMouth(viewMode?4.6:.72):null;
  const fpMode=bodyFirstPerson?gameOptions.values.firstPerson:'body',isolatedHands=fpMode!=='body';
  // A title-only actor uses the panorama depth buffer, not the gameplay player.
  const drawLocal=started&&!debugFlight&&!rigPick;
  const inventoryPreview=window.wildgridHomeAvatar?.visible();
  const panorama=titlePanorama&&!started&&!worldLoad;
  const titleShowcase=panorama&&window.wildgridHomeAvatar?.worldVisible();
  if(titleShowcase&&!titlePortrait&&previewClock>=titlePortraitRetry){
    titlePortraitRetry=previewClock+500;
    titlePortrait=findTitlePortrait();
  }
  const portrait=titleShowcase?titlePortrait:null;
  const homeAvatar=inventoryPreview||!!portrait;
  const direction=panorama?[Math.sin(titleYaw),-.15,-Math.cos(titleYaw)]:rigPick?rigPickDirection():cameraDirection();
  let eye=[player.x,player.y+player.eyeHeight,player.z], center=eye.map((n,i)=>n+direction[i]);
  if(portrait){
    const yaw=portrait.yaw+(titleReducedMotion.matches?0:Math.sin(titleYaw*3)*.12);
    eye=titlePortraitEye(portrait,yaw);center=[portrait.x,portrait.y+1.11,portrait.z];
  }else if(rigPick&&!panorama){eye=rigPickEye();center=eye.map((n,i)=>n+direction[i]);}
  else if(helmExternal&&!panorama){
    helmCamera??={rig:activeHelm,zoom:null,distance:null,forced:false};
    const limits=helmZoomLimits(activeHelm);
    const reach=Math.min(limits.max,helmCamera.zoom??limits.normal);
    const shot=helmOrbit(activeHelm,direction.map(v=>-v),reach,helmTerrainBounds,helmCamera.distance,cameraDt);
    helmCamera.distance=shot.distance;eye=shot.eye;center=shot.center;rigOrbitClose=false;
  }else if(viewMode!==0&&!debugFlight&&!panorama){
    const focus=[player.x,player.y+(player.gliding?.93:(actionOrbit?1.18:orbitClose?1.60:1.25)+player.eyeHeight-EYE_HEIGHT),player.z];
    const rig=platformDemo,onRig=rig?.assembled&&(rig.pilot||rigOnDeck(rig,player)),road=onRig&&!helmPowered(rig);
    if(onRig){
      if(roadCamera?.rig!==rig)roadCamera={rig,y:focus[1]};
      const response=1-Math.exp(-Math.max(0,cameraDt)*13);
      roadCamera.y+=Math.max(-.35,Math.min(.35,focus[1]-roadCamera.y))*response;
      roadCamera.y=Math.max(focus[1]-.22,Math.min(focus[1]+.22,roadCamera.y));
      focus[1]=roadCamera.y;
    }else roadCamera=null;
    const outward=direction.map(v=>-v),reach=actionOrbit?(orbitClose?2.05:3.85):(orbitClose?1.70:4.2);
    const arm=road?roadOrbit(focus,outward,reach,rig):{dir:outward,limit:sceneCameraClearance(focus,outward,reach,.15)};
    const distance=arm.limit;
    const recovery=actionOrbit?7:16;
    if(actionOrbit!==actionOrbitBefore){orbitDistance=Math.min(reach,distance);actionOrbitBefore=actionOrbit;}
    orbitDistance=Math.min(distance,orbitDistance+(distance-orbitDistance)*(1-Math.exp(-cameraDt*recovery)));
    // Keep the selected view, but use the eye temporarily rather than seeing
    // the inside of the head when a real surface forces Orbit into the body.
    rigOrbitClose=!!onRig&&orbitDistance<(rigOrbitClose?.88:.62);
    if(portalMouth&&!onRig){
      const weight=easing(1-portalMouth.distance/2.25);
      const optical=[focus[0],focus[1]+(player.y+player.eyeHeight-focus[1])*weight,focus[2]];
      const boom=keepCameraBeforeMouth(portalMouth,optical,arm.dir,orbitDistance*(1-weight));
      eye=optical.map((v,i)=>v+arm.dir[i]*boom);
      center=eye.map((v,i)=>v+direction[i]);
      bodyFirstPerson=boom<.62;orbitThrough=true;
    }else {
      const orbitEye=focus.map((v,i)=>v+arm.dir[i]*Math.max(.01,orbitDistance));
      // Looking straight up near the ground can squeeze the rear camera into
      // the avatar's legs even when the arm is longer than the old .62 cutoff.
      const bodyHeight=player.sneaking||player.gliding?SNEAK_HEIGHT:PLAYER_HEIGHT;
      const insideAvatar=Math.hypot(orbitEye[0]-player.x,orbitEye[2]-player.z)<.39&&orbitEye[1]>player.y-.08&&orbitEye[1]<player.y+bodyHeight+.08;
      if(started&&(rigOrbitClose||orbitDistance<.62||insideAvatar))bodyFirstPerson=true;
      else {center=focus;eye=orbitEye;}
    }
  }
  if(viewMode===0)rigOrbitClose=false;
  if(bodyFirstPerson&&!orbitThrough){
    const first=firstPersonView();
    eye=first.eye;firstAttempt=first.attempt;const bodyScale=portalMouth?easing(portalMouth.distance/.72):1;firstBodyOffset=first.bodyOffset.map(n=>n*bodyScale);center=eye.map((n,i)=>n+direction[i]);
    eyeClamped=!player.gliding&&first.distance<.195;
  }
  const cameraMotion=started&&!debugFlight&&!rigPick&&!activeHelm&&!isDead();
  const onFoot=cameraMotion&&playing&&!creativeFlying&&!player.gliding&&!mantle&&!hatchClimb&&!traversal.wall&&
    (player.airPose!=='swim'&&player.airPose!=='retroswim');
  const walkCamera=locomotionCamera.step(cameraDt,{
    sprintFov:cameraMotion&&gameOptions.values.sprintFov,
    moving:onFoot&&player.moving,sprinting:player.sprinting,
  });
  const range=renderRadius();
  const settingVista=vistaChunks(gameOptions.values.vistaDistance,range,Boolean(touch?.enabled));
  const vista=terrainVista&&started?worldVistaRadius(range):0;
  const normalFog=range===2?[22,32]:range===3?[28,47]:[range*12,range*16];
  const skyActorRange=touch?.enabled?SKY_ACTOR_MOBILE_RANGE:SKY_ACTOR_RANGE;
  // Like depth clamping the opening, a small near plane prevents the world
  // side walls disappearing for the last few centimetres of the crossing.
  const preferredNear=portalMouth?Math.max(.012,Math.min(.08,Math.abs(portalSide(portalMouth.gate,eye[0],eye[2]))*.40)):.08;
  const fov=touchVerticalFov(width/height,touch?.portrait)+walkCamera.fov,aspect=width/height;
  const rig=platformDemo;
  const cameraGuard=started&&!debugFlight&&!rigPick?cameraNearPlane(eye,preferredNear,fov,aspect,cameraBoundsAt,
    rig?.assembled?r=>vehicleCollides(rig,[eye[0]-r,eye[1]-r,eye[2]-r,eye[0]+r,eye[1]+r,eye[2]+r]):null):{near:preferredNear,blocked:false};
  const near=cameraGuard.near;
  const projection = perspective(fov, aspect, near, Math.max(WORLD_CEILING+128,vista*16+WORLD_CEILING,started?skyActorRange+192:0));
  if(portrait){projection[8]=width/height<.8?-.39:-.59;projection[9]=width/height<.8?.025:.10;}
  const originX=chunkCoord(rigPick?.camera.x??player.x)*CHUNK_SIZE,originZ=chunkCoord(rigPick?.camera.z??player.z)*CHUNK_SIZE;
  const rebase=([x,y,z])=>[x-originX,y,z-originZ];
  const view=lookAt(rebase(eye),rebase(center),[0,1,0],rigPick?.camera.yaw??player.yaw);
  if(started&&!debugFlight&&!rigPick)damageView(view,damageCamera.renderSample(performance.now()));
  dropScreenCamera=started&&playing&&mode==='survival'&&!debugFlight?{eye,view,projection,originX,originZ}:null;
  if(started&&playing&&hudVisible&&!isDead())worldMap?.drawPings(view,projection,originX,originZ,width,height,player);
  else worldMap?.hidePings();
  const canPeek=started&&playing&&!debugFlight&&mode==='survival'&&viewMode===0&&bodyFirstPerson&&!portalMouth&&!player.gliding&&gameOptions.values.nightCreatures&&!isDead();
  // Keep the intended hidden scare, but detect a blocked lean rather than
  // exposing real geometry behind the wall. Trigger only while staring into
  // an opaque close face, not when brushing a wall sideways.
  const opaqueAt=(x,y,z)=>{const b=getBlock(x,y,z),m=BLOCK_BY_ID.get(b?.type);return solidBlock(b)&&!m?.partial&&!m?.cutout&&!m?.rock;};
  const attempted=canPeek&&firstAttempt&&cameraClipsVoxel(firstAttempt,direction,aspect,opaqueAt);
  const closeFace=attempted?castBlockRay(.32,eye,direction):null;
  const clipping=!!(closeFace&&closeFace.distance<.32&&opaqueAt(closeFace.x,closeFace.y,closeFace.z));
  voidSwimmer=stepVoidSwimmer(voidSwimmer,clipping,worldTime,eye,direction);
  const handProgress=Math.max(0,Math.min(1,(worldTime-handSwingStart)/handDuration()));
  const throwStroke=handAction==='throw'&&handProgress<1?throwSwingPose(handProgress,throwPower):null;
  const eatPose=handAction==='eat'&&handProgress<1?{...eatBite(handProgress),left:offhandSwing}:null;
  const rightItem=eatPose&&!offhandSwing?'wildberry':equip.type;
  const leftItem=eatPose&&offhandSwing?'wildberry':offEquip.type;
  const actionSwing=eatPose?1.58*eatPose.lift+.11*eatPose.chew:throwStroke?.lift??Math.sin(Math.PI*Math.sqrt(handProgress))*(handAction==='place'?.65:1.05);
  const combo=!playerModel&&handAction==='break'&&comboSword===equip.type?swordCombo:0;
  const vanillaHit=!playerModel&&!offhandSwing&&handAction==='break'?vanillaStrike(handProgress):null;
  const swordStroke=combo?swordSweepPose(handProgress,combo):null;
  const hatchPose=hatchClimb?{x:player.x,y:player.y,z:player.z,ux:Math.sin(player.yaw),uz:-Math.cos(player.yaw),
    grip:.30,distance:.06,top:player.y+1,t:hatchClimb.t}:null;
  const wallClimb=traversal.wall&&{ux:-traversal.wall.nx,uz:-traversal.wall.nz,t:.5};
  const ladderClimb=activeLadder&&{ux:activeLadder.nx,uz:activeLadder.nz,t:.5};
  const climb=mantle??hatchPose??(wallClimb||ladderClimb||null);
  const climbPose=started&&climb?(climb===wallClimb?wallGripPose(traversal):climb===ladderClimb?wallGripPose({wall:true,phase:ladderPhase,crest:false}):sampleMantlePose(climb)):null;
  const climbYaw=climbPose?Math.atan2(climb.ux,-climb.uz):player.facingYaw;
  const localPlayer={...player,y:avatarRenderY(player),poseHistory:vanillaPoseHistory,climbPose,facingYaw:climbYaw,headYaw:climbPose?Math.max(-1.36,Math.min(1.36,Math.atan2(Math.sin(player.yaw-climbYaw),Math.cos(player.yaw-climbYaw)))):player.headYaw,shadeVeil:started&&mode==='survival'?(shadeEcho??0):0,hurtTint:started&&mode==='survival'?avatarHurtAmount(performance.now()):0,x:player.x-originX,z:player.z-originZ,pitch:viewMode!==0?player.headPitch:player.pitch,
    armSwing:offhandSwing||climbPose?0:actionSwing,leftArmSwing:offhandSwing&&!climbPose?actionSwing:0,
    bowPose:started&&!climbPose&&rightItem==='bow'?bowPose(performance.now()):null,
    crossbowPose:started&&!climbPose&&rightItem==='crossbow'?{...crossbowPose(performance.now()),firstPerson:bodyFirstPerson}:null,
    eatPose:climbPose?null:eatPose,rightItem,leftItem,
    rightHolding:!climbPose&&!!rightItem&&(!throwStroke||!!selectedVisual()),leftHolding:!climbPose&&!!leftItem,
    climbProgress:climbPose?climb.t:null,
    vanillaAction:started&&handProgress<1?{side:offhandSwing?'left':'right',progress:handProgress,name:swordStroke?(combo<0?'sword_left':'sword_right'):handAction==='throw'?'throw':handAction+'_'+(offhandSwing?'left':'right')}:null,
    vanillaAttackLift:swordStroke?swordStroke.raised*1.49:vanillaHit?vanillaHit.lift*1.22:undefined,swordStroke,throwStroke,gaitWeight};

  const worldSeconds=mode==='survival'?dayClock.seconds:creativeMinute===null?null:daySecondForMinute(creativeMinute);
  const guestSkyRoom=started&&mode==='survival'&&roomWorld&&!roomWorld.isHost?roomWorld:null;
  if(skyRoom!==guestSkyRoom){skyRoom=guestSkyRoom;roomSkySeconds=null;}
  const skySeconds=guestSkyRoom?(roomSkySeconds=reconcileSkySeconds(roomSkySeconds,worldSeconds,cameraDt)):worldSeconds;
  const sky=started&&skySeconds!==null?daylightAt(skySeconds):null;
  const useWeather=started&&(mode==='survival'||!roomWorld);
  const weatherNow=performance.now();
  if(useWeather&&(!weatherSample||weatherNow>=weatherSampleAt)){
    const previous=weatherSample;
    weatherSample=localWeather(mode==='survival'?skySeconds:creativeWeatherSeconds);
    if(!weatherSample.canSnow){
      weatherView.state.snow=weatherSnowAmount=weatherSnowPreview=0;
    }
    if(weatherSample.canSnow||weatherSample.arid)weatherView.state.rain=0;
    if(previous&&(previous.canSnow!==weatherSample.canSnow||previous.arid!==weatherSample.arid)){
      snowCover?.reset();drawPrecipitation?.reset();
    }
    weatherSampleAt=weatherNow+240;
  }
  const weather=useWeather?weatherView.sample(weatherSample,cameraDt):null;
  updateOceanStrength(weather);
  const visualSky=weather?weatherSky(sky??creativeSky,weather):(sky??creativeSky);
  const sun=visualSky.sun;
  const tint=sky||weather?visualSky.tint:DAY_TINT;
  const dampFog=base=>weather?weatherFogRange(base,weather):base;
  const leafPalette=weather?.foliage??noFoliage;
  const windScale=reducedDamageMotion.matches?.38:1;
  const leafWind=[(weather?.windX??0),(weather?.windZ??0),previewClock*.001];
  const snowAmount=useWeather?(weatherPreset==='auto'?weatherSnowAmount:weatherSnowPreview):0;
  const snowLine=-512; // No elevation threshold for weather snow.
  const thickWeather=weather&&weatherFogStrength(weather)>.003;
  const distantMist=thickWeather?dampFog([60,skyActorRange]):null;
  const mistContrast=distance=>distantMist?1-easing(Math.max(0,Math.min(1,(distance-distantMist[0])/(distantMist[1]-distantMist[0])))):1;
  // Keep cached terrain shadow maps on their existing four-second budget;
  // the visible sun, water and direct lighting can move every frame.
  const shadowTick=sky?Math.round((skySeconds%DAY_LENGTH)/4):0;
  const shadowSun=sky?solarAt(shadowTick*4):sun;
  const direct=sky?visualSky.direct*Math.min(1,Math.max(0,(sun[1]-.07)*8)):weather?visualSky.direct:1;
  const lighting=lightingEnabled&&direct>.01?sunShadow:null;
  const measured=started&&(animationMenu.open||playerModel?.hasLightInput)?readCpmWorldLight(player,sky):null;
  if(animationMenu.open)paintCpmLightMeter(measured);
  if(playerModel?.native&&!debugFlight) {
    const selected=CPM_POSE_MOTIONS[playerModel.animationGroups?.[modelPose>=0?modelPose:modelAnimation]?.pose?.toUpperCase()];
    const motion=portrait||climbPose?'idle':selected??(player.grounded&&player.sneaking?(player.moving?'sneakwalk':'sneak'):player.airPose);
    if(lastTiltModel!==playerModel){cpmVisualTilt=0;lastTiltModel=playerModel;}
    const bodyPitch=climbPose?0:cpmTiltTarget(motion,localPlayer.pitch,{
      prone:!!selected||waterContact(player,waterAt).submergence>=.5,
      swimStyle:playerModel.swimStyle,explicit:!!selected,
    });
    cpmVisualTilt=stepCpmTilt(cpmVisualTilt,bodyPitch,cameraDt);
    localPlayer.glideTilt=cpmVisualTilt;
    const previewGait=!player.moving&&(selected==='walk'||selected==='run'||selected==='sneakwalk');
    playerModel.control(motion,modelAnimation,simulationRunning()||!started||animationMenu.open,previewClock,
      previewGait?previewClock*(selected==='run'?.011:selected==='sneakwalk'?.004:.007):player.gaitPhase/.6661999821662903,previewGait?(selected==='sneakwalk'?.45:.75):gaitWeight,
      localPlayer.headYaw,cpmRelativePitch(localPlayer.pitch,cpmVisualTilt,motion,bodyPitch),localPlayer.armSwing,cpmGearInput(),measured?.value??(started?0:15),drawLocal||homeAvatar,started&&localPlayer.rightHolding,player.sneaking,started&&localPlayer.leftHolding,localPlayer.leftArmSwing,handProgress,climbPose,previewGait?null:{x:player.cpmTravelX??0,y:player.velocityY,z:player.cpmTravelZ??0,yaw:localPlayer.facingYaw??player.yaw},started&&playerModel.conditions?.length?cpmConditionInputs(localPlayer,equip,offEquip):null,modelPose);
    if((drawLocal||(homeAvatar&&(ui.inventory.hidden||!playerModel.drawPreview)))&&playerModel.sample){const start=measureFrame?performance.now():0;playerModel.sample(gameOptions.values.cpmPoseRate);if(measureFrame)cpmMs+=performance.now()-start;}
  }

  const impact=bodyImpact.sample(performance.now(),localPlayer.facingYaw??localPlayer.yaw);
  localPlayer.glideTilt=(localPlayer.glideTilt??0)+impact.pitch;localPlayer.impactRoll=impact.roll;

  const darkWave=caveWaveAt(player.x,player.y+.95,player.z)??caveWaveAt(...eye);
  setRenderCaveBlackout(gl,darkWave,originX,originZ);
  const avatar=playerModel??vanillaModelRenderer??skinRenderer??vanillaHand;
  const movingLights=movingTorchUniform(originX,originZ,darkWave);
  const actorLightProbe=createSceneLightProbe(movingLights,originX,originZ,tint,direct);
  if(drawLocal&&started)Object.assign(localPlayer,actorLightProbe(player,null,null,true));
  const hull=platformDemo?.assembled?platformDemo:null;
  const hullCenter=hull?[hull.x,hull.y+hull.extent[4],hull.z]:null;
  const warpNow=performance.now(),warpSweep=currentVehicleSweep(hull,warpNow);
  let farHull=null,farHullTriangles=0,farWhaleVisible=false;
  if(started&&hull&&drawFarHull&&!warpSweep&&!currentWarpDestination(hull,warpNow)&&!activeHelm){
    const e=hull.extent,q=[0,1,2].map(i=>(e[i]+e[i+3])*.5);
    const worldBox=vehicleBox(hull,{x:0,y:0,z:0,bounds:e});
    const d=Math.hypot(...eye.map((v,i)=>Math.max(worldBox[i]-v,0,v-worldBox[i+3])));
    if(d>176){
      const model=rigBatchMatrix(hull,originX,originZ);
      const axes=[0,4,8].map(i=>[model[i],model[i+1],model[i+2]]);
      const sight=farActorSight(vehicleOrigin(hull,...q),q.map((v,i)=>e[i+3]-v),eye,view,projection,height,skyActorRange,axes);
      // Large nearby hulls keep their detail; small targets are one cached draw.
      if(d>300||sight.pixels<130)farHull={model,worldBox,...sight,contrast:sight.contrast*mistContrast(d)};
    }
  }
  const hullBatches=farHull?null:rigBatchVisible(hull);
  const riderVisual=warpAvatarVisual(hull,warpSweep,localWarpMember(),player,warpNow);
  if(riderVisual)localPlayer.warpTint=riderVisual.tint;
  const warpClip=vehicleClipPlane(hull,warpSweep,originX,originZ);
  // In open daylight, built-in hull cubes can share one ambient sample. In a
  // cabin or torch-lit area keep per-cell shading; their shadow mesh can still batch.
  const shadowRigBatch=hullBatches;
  const colorRigBatch=hullBatches&&!hull.lights.length&&!movingLights.some((n,i)=>i%4===3&&n>0)&&hull.collisionIndex?.envelope&&world.knownEmptyAbove(vehicleBox(hull,hull.collisionIndex.envelope),1,true)?hullBatches:null;
  const equipmentLighting=pose=>actorLightProbe({x:pose[12]+originX,y:pose[13],z:pose[14]+originZ},.12);
  if(drawLocal&&(localPlayer.crossbowPose||localPlayer.bowPose)&&!playerModel)avatar?.preparePose?.(localPlayer,previewClock,!player.moving&&player.grounded,player.moving&&player.grounded,gaitWeight);
  const mainPose=drawLocal&&started&&localPlayer.rightHolding?thirdHeldPose(localPlayer,playerModel?.handBone?.(),equip.lower,playerModel?.heldHand?.(false),false,rightItem,!playerModel):null;
  const offPose=drawLocal&&started&&localPlayer.leftHolding?thirdHeldPose(localPlayer,null,offEquip.lower,playerModel?.heldHand?.(true),true,leftItem,!playerModel):null;
  const roomActors=roomWorld&&started&&vanillaHand?remoteAvatars?.prepare(roomWorld,{projection,view,eye,originX,originZ,dt:cameraDt,local:player,
    warpVisual:(id,a)=>warpAvatarVisual(hull,warpSweep,id,a,warpNow),
    readLight:a=>readCpmWorldLight(a,sky).value,
    firstPerson:bodyFirstPerson,vanilla:vanillaHand,lighting,visible:hudVisible,occluded:roomNameOccluded,lit:cpmWorldLight,
    cpmPoseRate:gameOptions.values.cpmPoseRate,measureCpm:measureFrame?ms=>{cpmMs+=ms;}:null,
    lightingAt:(pos,right,left)=>{
      const side=isLightEmitter(left)?-1:isLightEmitter(right)?1:0;
      const held=side?[pos.x+Math.cos(pos.yaw)*side*.27,pos.y+(pos.sneaking?1.12:1.33),pos.z-Math.sin(pos.yaw)*side*.27,.94]:null;
      if(held)held[3]*=1-caveBlackoutAt(darkWave,held[0],held[1],held[2]);
      return actorLightProbe(pos,null,held,true);
    },
    drawHeld:(id,pose,actor)=>heldRenderer.draw(id,projection,view,pose,atlasTexture,actor.roofReadable?null:lighting,actor),
    castHeld:(submit,id,pose)=>heldRenderer.castShadow(submit,id,pose,atlasTexture)}):null;
  const doorClock=performance.now(),activeDoors=prepareDoorSwings(doorClock);
  function terrainRanges(c,loaded,draw,hidden){
    const swing=activeDoors.get(c);
    const emit=hidden?(first,count)=>drawOutsideSections(first,count,hidden,draw):draw;
    if(!swing){forReadyTerrainRange(c,loaded,emit);return;}
    forReadyTerrainRange(c,loaded,(first,count)=>withoutDoorBands(first,count,swing.bands,emit));
  }
  const shadowStart=measureFrame?performance.now():0;
  const mobile=Boolean(touch?.enabled),effectLevel=gameOptions.values.renderScale?0:dynamicResolution.effectLevel;
  const shadowRange=lighting?shadowExtent(gameOptions.values.shadowDistance,mobile,effectLevel):0;
  if(lighting){
    const sx=Math.floor(player.x),sz=Math.floor(player.z);
    const surface=world.loaded(sx,sz)?world.getTop(sx,sz,actorSkyOpaque):terrainHeight(sx,sz,profile);
    const focus=shadowFocus(player,surface+1,shadowRange);
    const caster=platformDemo&&heldRenderer&&!warpClip&&!farHull?platformDemo:null;
    // Hull and avatar have very different bounds and must never share a light frustum.
    const hullBox=caster?.assembled?vehicleBox(caster,{x:0,y:0,z:0,bounds:caster.extent}):null;
    const hullShadow=hullBox?{identity:caster.collisionIndex??caster,
      center:[0,1,2].map(i=>(hullBox[i]+hullBox[i+3])*.5),
      radius:Math.hypot(hullBox[3]-hullBox[0],hullBox[4]-hullBox[1],hullBox[5]-hullBox[2])*.61+3,
      pose:[caster.x,caster.y,caster.z,caster.yaw??0,caster.pitch??0,caster.roll??0,caster.divePitch??0],
      revision:[meshRevision,chestLids.size?Math.floor(doorClock/50):0].join('/')}:null;
    if(started&&!debugFlight)avatar?.preparePose?.(localPlayer,previewClock,!player.moving&&player.grounded,player.moving&&player.grounded,gaitWeight);
    // Reuse the near map only when its projection and actual caster draw
    // ranges match. Tree seam ownership is part of the ranges, not just a
    // chunk revision. Animated doors keep the original invalidation path.
    let nearCasterPlanes=null,nearCasterPlan=null;
    const nearCasterSignature=shadowNearReuse&&!activeDoors.size?planes=>{
      nearCasterPlanes=planes;nearCasterPlan=[];
      let key='';
      for(const c of world.chunks.values()){
        if(!c.buffer||!c.meshReady||!chunkInView(planes,c,c.renderBounds,originX,originZ))continue;
        let id=shadowChunkIds.get(c);
        if(id===undefined){id=nextShadowChunkId++;shadowChunkIds.set(c,id);}
        const tag=id+':'+(c.shadowDrawRevision??0)+':';
        terrainRanges(c,world.chunks,(first,count)=>{nearCasterPlan.push(c,first,count);key+=tag+first+':'+count+';';},
          terrainSectionCull?hiddenSections(planes,c,originX,originZ):null);
      }
      return key;
    }:null;
    lighting.render({target:player,focus,extent:shadowRange,originX,originZ,light:shadowSun,
      nearCasterSignature,stableRevision:nearCasterSignature?[modelLoadGeneration,started,mode,shadowTick,terrainSectionCull].join('/'):'',casterAtlas:atlasTexture,
      farExtent:Math.min(288,Math.max(shadowRange*2.65,range*16+24)),hull:hullShadow,liveExtent:roomActors?.shadowExtent,revision:[meshRevision,modelLoadGeneration,started,mode,shadowTick,activeDoors.size?Math.floor(doorClock/33):0].join('/'),width:pixelWidth,height:pixelHeight},(submit,planes)=>{
      if(nearCasterPlan&&planes===nearCasterPlanes){
        for(let i=0;i<nearCasterPlan.length;i+=3){
          const c=nearCasterPlan[i];
          submit(c.buffer,nearCasterPlan[i+2],40,12,atlasTexture,c.originX-originX,0,c.originZ-originZ,0,false,c.nearIndex??null,.42,0,nearCasterPlan[i+1]);
        }
        return;
      }
      for(const c of world.chunks.values()){
        if(!c.buffer||!c.meshReady||!chunkInView(planes,c,c.renderBounds,originX,originZ))continue;
        terrainRanges(c,world.chunks,(first,count)=>{
          submit(c.buffer,count,40,12,atlasTexture,c.originX-originX,0,c.originZ-originZ,0,false,c.nearIndex??null,.42,0,first);
        },terrainSectionCull?hiddenSections(planes,c,originX,originZ):null);
        const moving=activeDoors.get(c);
        if(moving)submit(moving.buffer,moving.count,40,12,atlasTexture,c.originX-originX,0,c.originZ-originZ);
      }
    },started&&(!debugFlight||roomActors)?submit=>{
      if(!debugFlight){
        if(!riderVisual?.hidden){
          avatar?.castShadow?.(submit,localPlayer);
          heldRenderer.castShadow(submit,rightItem,mainPose,atlasTexture);
          heldRenderer.castShadow(submit,leftItem,offPose,atlasTexture);
        }
        if(mode==='survival'){
          let count=0;
          for(const item of drops.items){
            if(Math.hypot(item.x-player.x,item.y-player.y,item.z-player.z)>3)continue;
            if(!item.death&&!dropVisible(item.age,reducedDamageMotion.matches||Math.hypot(item.x-eye[0],item.y-eye[1],item.z-eye[2])<1.5,((Math.floor(item.x*19)^Math.floor(item.z*23))&15)/32))continue;
            heldRenderer.castShadow(submit,item.id,dropPose(item,worldTime,originX,originZ),atlasTexture);
            if(++count>=12)break;
          }
        }
      }
      if(caster&&!caster.assembled)paintVehicle(caster,originX,originZ,(id,pose,cell,baked)=>heldRenderer.castShadow(submit,id,pose,atlasTexture,rigGlassFaceMask(caster,cell),baked),shadowRigBatch);
      roomActors?.castShadow(submit);
    }:null,hullShadow?submit=>paintVehicle(caster,originX,originZ,(id,pose,cell,baked)=>{
      heldRenderer.castShadow(submit,id,pose,atlasTexture,rigGlassFaceMask(caster,cell),baked);
    },shadowRigBatch):null);
  }

  if(measureFrame)frameCosts.shadow=lighting?performance.now()-shadowStart:0;
  const seconds=previewClock*.001;
  const skyCloudOffset=point=>cloudOffset(...point,seconds);
  const cloudEye=skyCloudOffset(eye);
  const cloudMode={off:0,shader:1,blocky:2}[gameOptions.values.clouds]??2;
  const waterSetting=gameOptions.values.waterReflections;
  const waterMode=waterSetting==='off'?0:waterSetting==='scene'&&!mobile&&effectLevel<2?2:1;
  const cloudQuality=mobile||effectLevel>=1?0:1,cloudHeight=gameOptions.values.cloudHeight;
  const allowPlanar=waterMode===2;
  const cabinView=vehicleWaterOverride(platformDemo,...eye)===false;
  const wetPoint=nearbyWaterPoint(eye,cabinView);
  // The cabin stays dry for collision and breathing while the outside world
  // uses the surrounding water medium. The hull is a separate lit draw pass.
  const underwater=!!wetPoint||waterAt(...eye);
  const waterSky=underwater?(wetPoint?waterOpticalSurface(...wetPoint):eye[1]+1):0;
  const seaZone=underwater&&(profile.generation==="continents-v1"||profile.skyRuins)?biomeAt(Math.floor(eye[0]),Math.floor(eye[2]),profile,eye[1]):null;
  const seaDay=underwater?Math.max(0,Math.min(1,visualSky.sun[1]*2.4)):1;
  const mobFog=underwater?{eye:rebase(eye),...marineFog(seaZone,range,Math.max(0,waterSky-eye[1]),seaDay)}:null;
  const visible=[],mirrorChunks=[],liquids=[],detailed=new Map();
  const planes=viewPlanes(projection,view);
  let culledChunks=0,culledMobs=0;
  const mobInView=(m,pad=2.8)=>boxInView(planes,m.x-originX-pad,m.y-pad,m.z-originZ-pad,m.x-originX+pad,m.y+pad+1.8,m.z-originZ+pad);
  const vistaDepth=vista&&!underwater?terrainHeight(Math.floor(eye[0]),Math.floor(eye[2]),profile)-eye[1]:0;
  const showVista=vistaVisibility.update(profile,Boolean(vista),underwater,vistaDepth,cameraDt);
  const presentation=showVista?[...world.chunks.values(),...retiringTerrain.values()]:world.chunks.values();
  const visualTreeRoots={get(id){
    const full=world.chunks.get(id);if(full?.meshReady)return full;
    const old=retiringTerrain.get(id);if(old?.meshReady)return old;
    const [x,z]=id.split(',').map(Number);
    return showVista&&terrainVista.hasTile(x,z)?{meshReady:true}:undefined;
  }};
  for(const c of presentation){
    if(!c.meshReady||!c.count&&!c.waterCount)continue;
    if((portalStreamKeys.has(c.id)||portalHeldChunks.has(c.id))&&Math.max(Math.abs(c.cx-chunkCoord(eye[0])),Math.abs(c.cz-chunkCoord(eye[2])))>range+1)continue;
    if(showVista&&c.lodAlpha===0)continue;
    const dx=Math.max(c.originX-eye[0],0,eye[0]-c.originX-16);
    const dz=Math.max(c.originZ-eye[2],0,eye[2]-c.originZ-16);
    if(!showVista&&Math.hypot(dx,dz)>(range*16+6))continue;
    if(c.waterBuffer&&c.waterCount&&chunkInView(planes,c,c.waterBounds,originX,originZ)){
      liquids.push(c);if(showVista)detailed.set(c.id,c.lodAlpha??1);
    }
    if(c.buffer&&c.count){
      if(allowPlanar)mirrorChunks.push(c);
      if(chunkInView(planes,c,c.renderBounds,originX,originZ))visible.push(c);else culledChunks++;
    }
  }
  // Only the player view uses wall occlusion. Off-camera casts and mirrored
  // views must keep their own visibility rules.
  const useWalls=(terrainWallCull??gameOptions.values.wallOcclusion)&&started&&!mobile&&!underwater&&!debugFlight;
  wallOcclusion.begin(eye,useWalls);
  let culledActors=0;
  const blockedWildlife=useWalls?new Set():null;
  if(blockedWildlife)for(const m of wildlife.mobs){
    if(!mobInView(m))continue;
    if(wallOcclusion.hidden(m.x-2.8,m.y-2.8,m.z-2.8,m.x+2.8,m.y+4.6,m.z+2.8)){blockedWildlife.add(m);culledActors++;}
  }
  const sectionPlan=new Map();let skippedSections=0,skippedVertices=0,wallSections=0,wallVertices=0;
  if(terrainSectionCull)for(const c of visible){
    let culled;
    if(!useWalls)culled=hiddenSections(planes,c,originX,originZ);
    else for(const section of c.terrainSections??[]){
      const b=section.bounds,x=c.originX,z=c.originZ;
      if(!chunkInView(planes,c,b,originX,originZ)){(culled??=[]).push(section);continue;}
      if(section.count>=96&&wallOcclusion.hidden(x+b[0],b[1],z+b[2],x+b[3],b[4],z+b[5])){
        (culled??=[]).push(section);wallSections++;wallVertices+=section.count;
      }
    }
    if(!culled)continue;
    sectionPlan.set(c,culled);skippedSections+=culled.length;
    for(const section of culled)skippedVertices+=section.count;
  }
  // Build contiguous ranges once and reuse before and after the depth pass.
  // Each chunk keeps one pooled array, not fresh commands per draw.
  for(const c of visible){
    const commands=terrainCommandCache.get(c)??[];commands.length=0;
    terrainRanges(c,showVista?visualTreeRoots:world.chunks,(first,count)=>{
      const n=commands.length;
      if(n&&commands[n-2]+commands[n-1]===first)commands[n-1]+=count;
      else commands.push(first,count);
    },sectionPlan.get(c));
    terrainCommandCache.set(c,commands);
    if(showVista&&commands.length)detailed.set(c.id,c.lodAlpha??1);
  }
  const {uniforms:u}=voxelLocations;
  const drawChunk=(c,liquid=false,fade=true,locations=voxelLocations,hidden=fade?sectionPlan.get(c):null,passOriginX=originX,passOriginZ=originZ)=>{
    const plan=!liquid&&fade?terrainCommandCache.get(c):null;
    if(plan&&!plan.length&&!activeDoors.has(c))return;
    const {attributes,uniforms:loc}=locations;
    gl.uniform1f(loc.uDetailFade,fade&&showVista?(c.lodAlpha??1):1);
    const index=liquid?c.waterIndex??null:c.nearIndex??null;
    terrainSubmission.bind(liquid?c.waterBuffer:c.buffer,attributes,index);
    try{
      gl.uniform2f(loc.uChunk,c.originX-passOriginX,c.originZ-passOriginZ);
      if(liquid)terrainSubmission.drawRange(0,c.waterCount,index);
      else {
        if(plan)terrainSubmission.drawRanges(plan,index);
        else terrainRanges(c,showVista?visualTreeRoots:world.chunks,(first,count)=>terrainSubmission.drawRange(first,count,index),hidden);
        const moving=activeDoors.get(c);
        if(moving){terrainSubmission.bind(moving.buffer,attributes);gl.drawArrays(gl.TRIANGLES,0,moving.count);}
      }
    }finally{terrainSubmission.end();}
  };
  const begin=(matrix,renderEye,clip,submerged,passProjection=projection)=>{
    // Empty chunks and distant geometry must converge to the same underwater color.
    const fogColor=submerged?mobFog?.color??UNDERWATER_FOG:visualSky.horizon;
    gl.colorMask(true,true,true,true);gl.depthMask(true);gl.clearColor(...fogColor,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.depthFunc(gl.LESS);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.useProgram(voxelProgram);
    gl.uniformMatrix4fv(u.uProjection,false,passProjection);
    gl.uniform4f(u.uPortalClip,0,0,0,0);
    gl.uniformMatrix4fv(u.uView,false,matrix);
    gl.uniform3fv(u.uFogColor,fogColor);
    gl.uniform3fv(u.uEye,rebase(renderEye));
    gl.uniform1f(u.uMirrorClip,clip===null?0:1);gl.uniform1f(u.uMirrorY,clip??0);
    gl.uniform1f(u.uLiquid,0);gl.uniform1f(u.uSubmerged,submerged?1:0);gl.uniform1f(u.uWaterLodEdge,0);
    gl.uniform2f(u.uSeaOptics,waterSky,seaDay);
    gl.uniform1f(u.uAnimTime,seconds);gl.uniform1f(u.uOceanStrength,oceanStrength);
    gl.uniform1f(u.uKelpTime,seconds);gl.uniform2f(u.uKelpOrigin,originX%4096,originZ%4096);
    gl.uniform1f(u.uWindMotion,windScale);gl.uniform3fv(u.uLeafWind,leafWind);gl.uniform2f(u.uLeafOrigin,originX%4096,originZ%4096);gl.uniform4fv(u.uSeasonLeaf,leafPalette);
    gl.uniform3f(u.uSnowSkin,snowAmount,snowLine,clip===null?(mobile?14:24):0);
    bindRigAirMask(platformDemo,u,originX,originZ);
    bindRenderCaveBlackout(gl,voxelProgram);
    gl.uniform4f(u.uShadowVeil,player.x-originX,player.y,player.z-originZ,shadeEcho??0);
    gl.uniform2f(u.uWaveOrigin,originX%4096,originZ%4096);
    gl.uniform3fv(u.uDayTint,tint);
    gl.uniform3fv(u.uSunDirection,sun);gl.uniform3fv(u.uWaterSun,sun);
    gl.uniform4fv(u['uMovingTorches[0]'],movingLights);
    gl.uniform1f(u.uDayDirect,direct);
    gl.uniform1f(u.uSmoothLighting,gameOptions.values.smoothLighting?1:0);
    if(submerged)gl.uniform2f(u.uFogRange,0,mobFog?.end??18);
    else gl.uniform2f(u.uFogRange,...dampFog(showVista&&clip===null&&settingVista?[vista*16*.16,vista*16]:normalFog));
    gl.uniform1f(u.uBrightness,gameOptions.values.brightness/100);
    if(terrainFilter){
      gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,terrainMips);
      gl.uniform1i(u.uTerrainMips,8);gl.uniform2f(u.uTileGrid,ATLAS_COLUMNS,atlasRows);
    }
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);
    gl.uniform1i(u.uWaterScene,3);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,pilotGlowAtlas??atlasTexture);gl.uniform1i(u.uPilotGlow,4);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);gl.uniform1i(u.uAtlas,0);
    if(sunShadow)sunShadow.apply(voxelProgram,!!lighting,clip===null);else unlitSun(gl,voxelProgram);
  };
  // Mobile still gets the shared sky/cloud reflection, without drawing the terrain twice.
  const portalEntries=[];
  if(portalIndex.size&&localPortals()&&!rigPick&&!debugFlight&&(!underwater||!activeHelm)){
    const mobilePortal=!!touch?.enabled,reach=Math.min(118,Math.max(mobilePortal?46:68,range*16+6));
    for(const a of portalIndex.nearby(eye[0],eye[2],reach)){
      const distance=Math.hypot(a.cx-eye[0],a.y+1+a.height*.5-eye[1],a.cz-eye[2]);
      if(distance>reach||!portalIndex.usable(a))continue;
      const hx=Math.abs(a.rx)*a.width/2+.06,hz=Math.abs(a.rz)*a.width/2+.06;
      const box=[a.cx-hx,a.y+1,a.cz-hz,a.cx+hx,a.y+1+a.height,a.cz+hz];
      if(!boxInView(planes,box[0]-originX,box[1],box[2]-originZ,box[3]-originX,box[4],box[5]-originZ))continue;
      const b=portalIndex.next(a);
      const aperture=portalAperture(a,view,projection,originX,originZ,pixelWidth,pixelHeight);
      if(!aperture)continue;
      portalEntries.push({gate:a,dest:b,ready:!!b,distance,box,aperture,rgb:portalRuneColor(a.code,portalColors)});
    }
    portalEntries.sort((a,b)=>a.distance-b.distance);
    portalEntries.length=Math.min(portalEntries.length,12);
    const candidates=portalEntries.filter(e=>e.dest&&(e.distance<8||!wallOcclusion.hidden(...e.box)));
    const selected=selectPortalViews(portalSlots,candidates,cameraDt,mobilePortal);
    const nearbyGate=portalMouth?.distance<1.8?portalMouth.gate:null;
    const keepReady=nearbyGate&&portalIndex.next(nearbyGate);
    if(!selected.length&&keepReady)selected.push({e:{gate:nearbyGate,dest:keepReady},slot:0,blend:()=>1});
    selected.sort((a,b)=>a.e.distance-b.e.distance);
    const now=performance.now(),installTurn=(portalLoadTurn++)%Math.max(1,selected.length);
    for(const [i,{e:viewGate,slot,blend}] of selected.entries()){
      const {gate:a,dest:b}=viewGate,warm=newPortalWarm(b,now,i===0);
      if(i===0)portalWarm=warm;
      const install=i===installTurn||portalMouth?.gate.id===a.id&&portalMouth.distance<.38;
      const tiles=warm.tiles,cx=chunkCoord(b.cx),cz=chunkCoord(b.cz),remoteOriginX=cx*16,remoteOriginZ=cz*16;
      const config=()=>({name:profile?.name??profile,seed:profile?.seed,generation:profile?.generation,anchors:worldAnchors,mode});
      const priming=warm.prime.move(cx,cz,warm.radius,warm,config);
      if(priming&&install)warm.prime.request(tiles,k=>world.chunks.has(k));
      if(install&&now>=warm.next){
        for(const [cx,cz,k] of tiles){
          if(world.chunks.has(k))continue;
          const base=priming?warm.prime.take(k):null;
          if(base||!priming||now-warm.start>800){world.ensure(cx,cz,base);warm.next=now+55;break;}
        }
      }
      const remoteChunks=tiles.map(t=>world.chunks.get(t[2])).filter(Boolean);
      const distant=remoteChunks.filter(c=>Math.max(Math.abs(c.cx-chunkCoord(player.x)),Math.abs(c.cz-chunkCoord(player.z)))>range);
      const centerChunk=world.chunks.get(cx+','+cz),budget=touch?.enabled?1:2.2;
      if(install&&centerChunk&&!centerChunk.meshReady&&distant.includes(centerChunk))rebuildNearbyChunks(1,[centerChunk],budget);
      else if(install&&distant.some(c=>c.dirty||c.liquidDirty))rebuildNearbyChunks(2,distant,budget);
      if(centerChunk?.meshReady&&viewGate.aperture){
        portalRenderer??=makePortalView(gl,createProgram);
        const side=Math.sign(portalSide(a,eye[0],eye[2]))||1;
        const remoteEye=portalPoint(a,b,eye);
        const re=[remoteEye[0]-remoteOriginX,remoteEye[1],remoteEye[2]-remoteOriginZ];
        const remoteProjection=portalCropProjection(projection,viewGate.aperture,pixelWidth,pixelHeight);
        const rv=transferPortalView(view,rebase(portalPoint(b,a,[remoteOriginX,0,remoteOriginZ])),
          [[1,0,0],[0,1,0],[0,0,1]].map(axis=>portalVector(b,a,axis))),rp=viewPlanes(remoteProjection,rv);
        const clip=[b.nx*side,0,b.nz*side,-side*(b.nx*(b.cx-remoteOriginX)+b.nz*(b.cz-remoteOriginZ))+.008];
        const through=remoteChunks.filter(c=>c.count&&chunkInView(rp,c,c.renderBounds,remoteOriginX,remoteOriginZ));
        const remoteLiquids=remoteChunks.filter(c=>c.waterCount&&chunkInView(rp,c,c.waterBounds,remoteOriginX,remoteOriginZ));
        const remoteRadius=settingVista||range;
        const remoteFog=dampFog(settingVista?[remoteRadius*16*.16,remoteRadius*16]:normalFog),fogEnd=remoteFog[1];
        if(!warm.vista&&!warm.vistaFailed)try{
          warm.vista=makeTerrainVista(gl,createProgram,()=>{vertexBindingsStale=true;},terrainCloudField,
            p=>({...vistaWorkerConfig(p),parallel:false}),{cacheBytes:16*1024*1024,coverBytes:4*1024*1024});
        }catch{warm.vistaFailed=true;}
        const remoteDetail=new Map([...through,...remoteLiquids].map(c=>[c.id,1]));
        viewGate.texture=portalRenderer.paint(viewGate.aperture,pixelWidth,pixelHeight,now,()=>{
          setRenderCaveBlackout(gl,null);
          begin(rv,remoteEye,null,false,remoteProjection);
          drawWorldSky(rv,skyCloudOffset(remoteEye),cloudQuality,remoteProjection);
          gl.uniform3fv(u.uEye,re);
          gl.uniform4fv(u.uPortalClip,clip);gl.uniform2f(u.uFogRange,...remoteFog);gl.uniform3f(u.uSnowSkin,snowAmount,snowLine,0);
          gl.uniform4f(u.uShadowVeil,0,0,0,0);gl.uniform4fv(u['uMovingTorches[0]'],portalNoLights);
          gl.uniform2f(u.uWaveOrigin,remoteOriginX%4096,remoteOriginZ%4096);
          gl.uniform2f(u.uKelpOrigin,remoteOriginX%4096,remoteOriginZ%4096);gl.uniform2f(u.uLeafOrigin,remoteOriginX%4096,remoteOriginZ%4096);
          bindRigAirMask(null,u,remoteOriginX,remoteOriginZ);
          if(sunShadow)sunShadow.apply(voxelProgram,false,false);else unlitSun(gl,voxelProgram);
          for(const c of through)drawChunk(c,false,false,voxelLocations,null,remoteOriginX,remoteOriginZ);
          warm.vistaCalls=warm.vista?.draw({camera:remoteEye,px:b.cx,pz:b.cz,near:range,radius:remoteRadius,profile,
            surface:(x,z)=>vistaSurface(x,z,profile),trees:(x,z)=>vistaTree(x,z,profile),paint:vistaFaceColor,detail:remoteDetail,
            readEdits:world.vistaEdits,readBuildChunks:world.vistaBuildChunks,portalClip:clip,fogRange:remoteFog,foliage:leafPalette,snowAmount,snowLine,
            projection:remoteProjection,view:rv,ox:remoteOriginX,oz:remoteOriginZ,horizon:visualSky.horizon,mood:tint,
            groundLighting:!!lighting,brightness:gameOptions.values.brightness/100,budget:install?.9:.35,
            water:{zenith:visualSky.zenith,sun:visualSky.sun,cloudEye:skyCloudOffset(remoteEye),seconds,direct,clouds:cloudMode,height:cloudHeight,reflect:waterMode}})??0;
          gl.useProgram(voxelProgram);
          if(remoteLiquids.length){
            gl.uniform1f(u.uLiquid,1);gl.uniform1f(u.uPlanar,0);
            gl.uniform1f(u.uClouds,0);gl.uniform1i(u.uCloudField,5);gl.uniform1f(u.uWaterReflections,1);
            gl.uniform3fv(u.uReflectionEye,re);gl.uniform3fv(u.uWaterZenith,visualSky.zenith);
            gl.uniform3fv(u.uWaterSun,visualSky.sun);
            gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
            for(const c of remoteLiquids)drawChunk(c,true,false,voxelLocations,null,remoteOriginX,remoteOriginZ);
            gl.disable(gl.BLEND);gl.uniform1f(u.uLiquid,0);
          }
          if(heldRenderer){
            let drawn=0;
            for(const item of drops.items){
              if(portalSide(b,item.x,item.z)*side<-.32||Math.hypot(item.x-b.cx,item.y-b.y-1,item.z-b.cz)>fogEnd+5||
                  !dropVisible(item.age,reducedDamageMotion.matches)||
                  !boxInView(rp,item.x-remoteOriginX-.4,item.y-.3,item.z-remoteOriginZ-.4,item.x-remoteOriginX+.4,item.y+.7,item.z-remoteOriginZ+.4))continue;
              const pose=dropPose(item,worldTime,remoteOriginX,remoteOriginZ);
              heldRenderer.draw(item.id,remoteProjection,rv,pose,atlasTexture,null,null,0,item.death===true,null,0,null,null,clip);
              if(++drawn>=32)break;
            }
          }
          if(currentTarget?.portal===a.id&&currentTarget.portalDest===b.id&&hudVisible){
            drawOutline(currentTarget,remoteProjection,rv,remoteOriginX,remoteOriginZ,1,[.57,.93,1]);
            drawMiningCracks(remoteProjection,rv,remoteOriginX,remoteOriginZ,a.id);
          }
          // The actual avatar (including a loaded CPM), never a cloned actor.
          if(drawLocal&&!isDead()&&portalSide(b,player.x,player.z)*side>.48&&
            Math.hypot(player.x-remoteEye[0],player.y-remoteEye[1],player.z-remoteEye[2])<44){
            const actor={...localPlayer,x:player.x-remoteOriginX,z:player.z-remoteOriginZ};
            avatar?.draw(remoteProjection,rv,actor,previewClock,!player.moving&&player.grounded,
              player.moving&&player.grounded,gaitWeight,null,null);
          }
        },slot);
        viewGate.mix=blend(!!viewGate.texture);
        setRenderCaveBlackout(gl,darkWave,originX,originZ);
      }else blend(false);
    }
    if(!selected.length)portalWarm=null;
  }
  retirePortalViews(performance.now());
  portalRenderer?.idle(performance.now());
  const mirrorStart=measureFrame?performance.now():0;
  const mirrorY=allowPlanar&&!underwater?reflectionPlane(liquids,eye,direction):null;
  let reflected=null;
  if(mirrorY!==null){
    const reflectedEye=[eye[0],2*mirrorY-eye[1],eye[2]];
    const matrix=mirroredView(view,mirrorY),mirrorPlanes=viewPlanes(projection,matrix);
    reflected=waterReflection.draw(pixelWidth,pixelHeight,previewClock,()=>{
      begin(matrix,reflectedEye,mirrorY,false);
      drawWorldSky(matrix,skyCloudOffset(reflectedEye),-1);
      for(const c of mirrorChunks){
        const dx=c.originX+8-eye[0],dz=c.originZ+8-eye[2];
        if(dx*dx+dz*dz<65*65&&chunkInView(mirrorPlanes,c,c.renderBounds,originX,originZ))drawChunk(c,false,false,voxelLocations,terrainSectionCull?hiddenSections(mirrorPlanes,c,originX,originZ):null);
      }
    });
  }else waterReflection.idle(previewClock,allowPlanar);
  if(measureFrame)frameCosts.mirror=mirrorY!==null?performance.now()-mirrorStart:0;
  const wantContact=started&&!debugFlight&&!mobile&&!underwater&&!!lighting&&gameOptions.values.contactShadows&&effectLevel<2;
  if(wantContact&&contactShadows===undefined){
    try{contactShadows=makeContactShadows(gl,createProgram,{nativeFX:glParams.get('gl2fx')==='native'});}catch(e){contactShadows=null;console.warn('Contact shadows unavailable:',e);}
  }
  if(!gameOptions.values.contactShadows)contactShadows?.release();
  const contact=wantContact&&contactShadows?.begin(pixelWidth,pixelHeight);
  begin(view,eye,null,underwater);
  if(!underwater)drawWorldSky(view,cloudEye,cloudQuality);
  // Nearby terrain establishes depth before the distant meshes.
  function drawWorldSky(matrix,offset,quality,passProjection=projection){
    if(!drawSurvivalSky)return;
    drawSurvivalSky(matrix,passProjection,visualSky,offset,cloudMode,quality,cloudHeight);
    gl.enable(gl.DEPTH_TEST);gl.useProgram(voxelProgram);
  }
  const nearD2=c=>(c.originX+8-eye[0])**2+(c.originZ+8-eye[2])**2;
  visible.sort((a,b)=>nearD2(a)-nearD2(b));
  // At desktop pixel counts, shade only surfaces that survive a cheap
  // depth pass. Keep the single submission on touch/low-resolution views.
  if(terrainDepthLocations&&pixelWidth*pixelHeight>=1250000&&!mobile&&visible.length>4&&!underwater){
    const d=terrainDepthLocations.uniforms;
    for(let i=0;i<terrainDepthMaxAttribs;i++)gl.disableVertexAttribArray(i);
    gl.useProgram(terrainDepthProgram);gl.uniformMatrix4fv(d.uProjection,false,projection);gl.uniformMatrix4fv(d.uView,false,view);gl.uniform1i(d.uAtlas,0);
    gl.uniform1f(d.uKelpTime,seconds);gl.uniform2f(d.uKelpOrigin,originX%4096,originZ%4096);
    gl.uniform1f(d.uWindMotion,windScale);gl.uniform3fv(d.uLeafWind,leafWind);gl.uniform2f(d.uLeafOrigin,originX%4096,originZ%4096);
    bindRigAirMask(platformDemo,d,originX,originZ);
    gl.colorMask(false,false,false,false);
    // Exact-depth matching between two linked programs can expose thin
    // cutouts/angled edges differently on different drivers. Submit chunks
    // containing layered glass or lava only once, with real depth writes.
    for(const c of visible)if(!c.singleTerrainPass)drawChunk(c,false,true,terrainDepthLocations);
    gl.colorMask(true,true,true,true);
    gl.depthMask(false);gl.depthFunc(gl.EQUAL);gl.useProgram(voxelProgram);
    for(const c of visible)if(!c.singleTerrainPass)drawChunk(c);
    gl.depthMask(true);gl.depthFunc(gl.LESS);
    for(const c of visible)if(c.singleTerrainPass)drawChunk(c);
  }else for(const c of visible)drawChunk(c);
  if(contact)contactShadows.apply(projection,view,sun,.36*Math.min(1,direct));
  vistaDrawCount=0;
  if(showVista){
    const lodStart=measureFrame?performance.now():0;
    vistaDrawCount=terrainVista.draw({camera:eye,px:player.x,pz:player.z,near:range,radius:vista,profile,
      surface:(x,z)=>vistaSurface(x,z,profile),trees:(x,z)=>vistaTree(x,z,profile),paint:vistaFaceColor,detail:detailed,warm:new Set(retiringTerrain.keys()),readEdits:world.vistaEdits,readBuildChunks:world.vistaBuildChunks,
      projection,view,ox:originX,oz:originZ,horizon:visualSky.horizon,mood:tint,groundLighting:!!lighting,foliage:leafPalette,snowAmount,snowLine,fogRange:settingVista?(thickWeather?dampFog([vista*16*.16,vista*16]):null):dampFog(normalFog),
      brightness:gameOptions.values.brightness/100,budget:touch?.enabled?1.2:vista>=256?1.6:2.6,
      water:{zenith:visualSky.zenith,sun:visualSky.sun,cloudEye,seconds,direct,clouds:cloudMode,height:cloudHeight,reflect:waterMode}});
    if(measureFrame)frameCosts.lod=Math.max(frameCosts.lod,performance.now()-lodStart);
  }else if(!vista)terrainVista?.clear();
  if(portalEntries.length){
    portalRenderer??=makePortalView(gl,createProgram);
    portalRenderer.draw(portalEntries,view,projection,originX,originZ,seconds);
  }
  const navigationVisible=started&&playing&&hudVisible&&!isDead()&&!debugFlight&&worldMap?.routeVisible;
  let guidedBlock=null;
  if(navigationVisible){
    drawNavigation(projection,view,originX,originZ,eye,direction);
    const {x,y,z}=waypointRoute.mark;
    if(!waypointRoute.mark.liveCenter&&Number.isInteger(y)&&world.loaded(x,z)&&Math.hypot(x-player.x,y-player.y,z-player.z)<160&&getBlock(x,y,z)){
      guidedBlock={x,y,z};
      drawOutline(guidedBlock,projection,view,originX,originZ,1,[1,.76,.30]);
    }
  }

  snowDrawn=useWeather&&snowCover?snowCover.draw({projection,view,eye,ox:originX,oz:originZ,dt:cameraDt,
    amount:snowAmount,roofAt:(x,z)=>{return snowZone(weatherZone(x,z),weatherSample?.season)?snowRoof(x,z):Infinity;},
    fogColor:visualSky.horizon,fogRange:dampFog(normalFog),daylight:Math.max(.22,tint[1]),mobile:!!touch?.enabled,underwater:underwater||cabinView}):0;
  if(snowDrawn)vertexBindingsStale=true;
  const cabinGlass=[];
  if(farHull&&!underwater&&farHull.contrast>0){
    const b=farHull.worldBox;
    if(boxInView(planes,b[0]-originX,b[1],b[2]-originZ,b[3]-originX,b[4],b[5]-originZ))
      farHullTriangles=drawFarHull({rig:hull,revision:hull.collisionIndex,atlas:atlasTexture,projection,view,model:farHull.model,
        horizon:visualSky.horizon,mood:tint,distance:farHull.distance,range:skyActorRange,contrast:farHull.contrast,
        color:(id,face)=>vistaFaceColor(id,face,null,[.46,.52,.56])});
  }
  if(started&&platformDemo&&heldRenderer&&!farHull){
    const rig=platformDemo.assembled?platformDemo:null;
    const emitters=new Map();
    for(const lamp of rig?.lights??[]){
      const [x,y,z]=vehicleLightOrigin(rig,lamp);
      const strength=lamp.emitterStrength*(1-caveBlackoutAt(darkWave,x,y,z));
      if(strength>0)emitters.set(lamp,[x-originX,y,z-originZ,strength]);
    }
    const packet=new Float32Array(12);
    paintVehicle(platformDemo,originX,originZ,(id,pose,cell,baked)=>{
      const lit=baked?actorLightProbe({x:hullCenter[0],y:hullCenter[1]+1,z:hullCenter[2]},.12):equipmentLighting(pose);
      if(rig&&cell?.localLights?.length){
        // Do not ray-test into the center of an opaque moving block. Sample its visible
        // faces in the shader instead, using nearby sources on the same vehicle.
        packet.fill(0);let slot=0;
        for(const lamp of cell.localLights){const light=emitters.get(lamp);if(light){packet.set(light,slot);slot+=4;}}
        if(slot)lit.pointLights=packet;
      }
      const omit=rigGlassFaceMask(rig,cell),overlay=cabinView&&cell&&(cell.waterPane||isFullGlass(id));
      if(overlay){if(lit.pointLights===packet)lit.pointLights=packet.slice();cabinGlass.push({id,pose,lit,omit,warpClip});}
      else heldRenderer.draw(id,projection,view,pose,atlasTexture,lighting,lit,0,false,rig?pilotGlowAtlas:null,omit,baked,warpClip);
    },colorRigBatch);
    if(warpSweep)drawVehicleWarpPlane(gl,lineProgram,projection,view,platformDemo,originX,originZ,warpSweep);
    const twin=currentWarpDestination(hull,warpNow);
    if(twin){
      const {pose,sweep}=twin,box=vehicleBox(pose,{x:0,y:0,z:0,bounds:pose.extent}),pad=11;
      if(boxInView(planes,box[0]-originX-pad,box[1]-1,box[2]-originZ-pad,box[3]-originX+pad,box[4]+1,box[5]-originZ+pad)){
        if(sweep.clip!==false){
          const clip=vehicleClipPlane(pose,sweep,originX,originZ);
          const light=actorLightProbe({x:pose.x,y:pose.y+pose.extent[4]+1,z:pose.z},.12);
          paintVehicle(pose,originX,originZ,(id,model,cell,baked)=>{
            heldRenderer.draw(id,projection,view,model,atlasTexture,lighting,light,0,false,pilotGlowAtlas,rigGlassFaceMask(pose,cell),baked,clip);
          },pose.blocks===hull.blocks?shadowRigBatch:null);
        }
        drawVehicleWarpPlane(gl,lineProgram,projection,view,pose,originX,originZ,sweep);
      }
    }
  }
  const mobsStart=measureFrame?performance.now():0;
  if(started){
    const mobVisibility=Math.min(gameOptions.values.entityDistance,showVista?Infinity:Math.max(range*16+7,44));
    const surface=(x,feet,z)=>{
      if(!world.loaded(x,z))return;
      for(let y=Math.floor(feet+.12);y>=feet-4;y--){
        const id=world.getMeshType(x,y,z);
        if(!id||BLOCK_BY_ID.get(id)?.plant)continue;
        if(BLOCK_BY_ID.get(id)?.fluid||BLOCK_BY_ID.get(id)?.partial||y+1>feet+.13)return;
        return y+1;
      }
    };
    const shadow=(x,y,z,r)=>{
      const distance=Math.hypot(x-eye[0],y-eye[1],z-eye[2]);
      const reach=Math.min(40,mobVisibility);
      if(distance>=reach)return;
      appendBlob(blobShadows.rows,x,y,z,r,originX,originZ,surface,
        Math.min(1,(reach-distance)/8)*(lighting?.72:1));
    };
    if(!debugFlight&&!rigPick)shadow(player.x,localPlayer.y,player.z,.79);
    if(!roomWorld)for(const n of playerNpcs)if(mobInView(n))shadow(n.x,n.y,n.z,.66);
    roomActors?.forEachVisible(a=>shadow(a.x+originX,a.y,a.z+originZ,.67));
    if(mode==='survival')for(const m of mobs.mobs)if(mobInView(m))shadow(m.x,m.y,m.z,m.day?.78:.62);
    const visibleMob=m=>{if(mobInView(m))return true;culledMobs++;return false;};
    if(mode==='survival'){
      const nightArt=mobAppearances.get('stillwatch')?.asset,dayArt=mobAppearances.get('brambleback')?.asset;
      const fallback=[],dayGroup=[],nightGroup=[];
      for(const m of mobs.mobs){
        if(m.day?!dayArt:!nightArt){fallback.push(m);continue;}
        if(visibleMob(m))(m.day?dayGroup:nightGroup).push(m);
      }
      const now=performance.now();
      for(let i=artCorpses.length-1;i>=0;i--){
        const corpse=artCorpses[i];
        if(now>=corpse.until){artCorpses.splice(i,1);continue;}
        corpse.death=1-(corpse.until-now)/570;
        if(visibleMob(corpse))(corpse.day?dayGroup:nightGroup).push(corpse);
      }
      drawGloam?.(projection,view,fallback,originX,originZ,actorLightProbe,visibleMob,mobFog);
      if(nightArt&&nightGroup.length)mobArt.draw(nightArt,projection,view,nightGroup,originX,originZ,DAY_TINT,eye,mobVisibility,world,actorLightProbe,mobFog);
      if(dayArt&&dayGroup.length)mobArt.draw(dayArt,projection,view,dayGroup,originX,originZ,DAY_TINT,eye,mobVisibility,world,actorLightProbe,mobFog);
    }
    const seen=wildlife.mobs.filter(m=>mobInView(m));
    culledMobs+=wildlife.mobs.length-seen.length+culledActors;
    const rendered=culledActors?seen.filter(m=>!blockedWildlife.has(m)):seen;
    for(const m of rendered)shadow(m.x,m.y,m.z,m.kind===2?.42:m.kind===1?.78:.63);
    blobShadows.draw(projection,view);
    const byKind=[[],[],[]],stock=[];
    for(const m of rendered)(mobAppearances.has(byWildKind[m.kind])?byKind[m.kind]:stock).push(m);
    drawWildlife?.(projection,view,stock,originX,originZ,DAY_TINT,eye,mobVisibility,world,false,actorLightProbe,mobFog);
    for(const [kind,group] of byKind.entries()){
      if(group.length)mobArt.draw(mobAppearances.get(byWildKind[kind]).asset,projection,view,group,originX,originZ,DAY_TINT,eye,mobVisibility,world,actorLightProbe,mobFog);
    }
  }
  if(started&&!underwater&&(drawSkyWhale||mobAppearances.has('sky-whale'))){
    const flight=currentSkyWhale(),[x,y,z]=flight.pos,basis=skyWhaleBasis(flight);
    const sight=farActorSight(flight.pos,[38,17,63],eye,view,projection,height,skyActorRange,
      [basis.subarray(0,3),basis.subarray(3,6),basis.subarray(6,9)]);
    sight.contrast*=mistContrast(sight.distance);
    if(sight.contrast>0&&boxInView(planes,x-originX-76,y-76,z-originZ-76,x-originX+76,y+76,z-originZ+76)){
      const horizon=visualSky.horizon,model=mobAppearances.get('sky-whale')?.asset;
      farWhaleVisible=true;
      if(model){
        const previewState=model.rig.clips.has('swim_loop')?'swim_loop':model.rig.clips.has('glide_loop')?'glide_loop':'idle';
        mobArt.draw(model,projection,view,[{x,y,z,previewTime:skyWhaleTime,previewState}],originX,originZ,tint,eye,
          Infinity,null,null,null,{basis,range:skyActorRange,visibility:sight.contrast,horizon});
      }else drawSkyWhale({flight,eye,projection,view,ox:originX,oz:originZ,horizon,tint,range:skyActorRange,visibility:sight.contrast});
    }
  }
  if(started&&!roomWorld&&anomalyArt.size){
    for(const [key,art] of anomalyArt){
      const group=[];
      for(const m of anomalies.mobs)if(m.key===key){
        group.push(m);
        if(m.echo)group.push({...m,...m.echo,clinging:false,anomalyEcho:true,flash:0,previewState:'idle'});
      }
      if(group.length)mobArt.draw(art,projection,view,group,originX,originZ,DAY_TINT,eye,Math.min(76,gameOptions.values.entityDistance),world,actorLightProbe,mobFog);
    }
    drawAnomalySignals(projection,view,originX,originZ,eye);
  }
  if(started){drawCombatShots(projection,view,originX,originZ,lighting,equipmentLighting);drawHookRope(projection,view,originX,originZ,bodyFirstPerson,cameraDt);}
  if(measureFrame&&started)frameCosts.mobs=performance.now()-mobsStart;
  const nativePortals=portalEntries.filter(e=>e.texture&&e.mix>.005);
  renderStats={scale,pixelWidth,pixelHeight,portalLive:nativePortals.length,portalLod:nativePortals.reduce((n,e)=>n+(portalNeighborhoods.get(e.dest.id)?.vistaCalls??0),0),
    portalPixels:nativePortals.reduce((n,e)=>n+e.texture.rect.w*e.texture.rect.h,0),terrain:visible.length,skipped:culledChunks,mobs:culledMobs,farHullTriangles,farWhaleVisible,shadowRange,skippedSections,skippedVertices,wallSections,wallVertices,culledActors};

  if(started&&heldRenderer)for(const f of fallingTrees){
    const light=equipmentLighting(fallPose(f,f.parts[0],originX,originZ));
    for(const leaf of f.leaves){
      const pose=fallPose(f,leaf,originX,originZ);
      heldRenderer.draw(leaf.id,projection,view,pose,atlasTexture,lighting,light);
    }
    for(const part of f.parts){
      const pose=fallPose(f,part,originX,originZ);
      heldRenderer.draw(f.id,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose));
    }
  }
  if(started&&heldRenderer)for(let i=landedWood.length-1;i>=0;i--){
    const {x,y,z,id,chunk,epoch}=landedWood[i];
    if(treeChunk(x,z)!==chunk||chunk.publishedEpoch>=epoch||world.getMeshType(x,y,z)!==id){
      landedWood.splice(i,1);continue;
    }
    const rotation=timberAngles.get([x,y,z].join());
    if(!rotation)continue;
    const pose=timberPose(rotation,x-originX,y,z-originZ);
    heldRenderer.draw(id,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose));
  }
  // The outline shader measures width in framebuffer pixels, not CSS pixels.
  if(started)drawStationDisplays(doorClock,projection,view,originX,originZ,eye,lighting,equipmentLighting);
  if(chestAreaAim&&playing&&hudVisible){
    const p=chestAreaPoint(),r=chestAreaRect(chestAreaAim.first??p,p);
    if(r)drawOutline({...r,type:'stone',bounds:[.02,1.025,.02,r.x1-r.x+.98,1.03,r.z1-r.z+.98]},projection,view,originX,originZ,.95,[1,.70,.31]);
  }
  const sceneFlameAnchors=[];
  const allowFlame=started&&!debugFlight&&gameOptions.values.debrisQuality!=='off';
  const dropOutlineScale=pixelHeight/height;
  let dropLabels=0;
  const annotated=mode==='survival'&&playing&&hudVisible&&!isDead()&&!debugFlight;
  if(started&&heldRenderer&&(mode==='survival'||localPortals()&&drops.items.length)){
    let shown=0,outlines=0;
    const calmDrops=reducedDamageMotion.matches;
    for(const item of drops.items){
      if(Math.abs(item.x-eye[0])+Math.abs(item.z-eye[2])>30)continue;
      const courier=drops.courierOwner(item),targeted=currentDrop?.item===item;
      // Cull distant off-screen objects without dropping nearby silhouettes at the edge of the camera.
      const distance=Math.hypot(item.x-eye[0],item.y-eye[1],item.z-eye[2]);
      if(!item.death&&!dropVisible(item.age,calmDrops||distance<1.5,((Math.floor(item.x*19)^Math.floor(item.z*23))&15)/32))continue;
      if(distance>2&&!projectDrop(item.x-originX,item.y+.20,item.z-originZ,view,projection,width,height,180))continue;
      const showEdge=annotated&&(targeted||outlines<12&&(item.death?distance<23:distance<=CLICK_PICKUP_RADIUS+4&&drops.pickupReady(item,player)));
      if(showEdge)outlines++;
      const count=drops.visualCount(item);
      const showLabel=!courier&&annotated&&(count>1||item.death)&&dropLabels<12&&distance<12;
      const pose=dropPose(item,courier?(-item.x*.73-item.z*.4+courier.yaw)/1.45:worldTime,originX,originZ);
      if(allowFlame&&item.id==='torch'&&sceneFlameAnchors.length<3&&distance<15&&!ambientWaterAt(item.x,item.y+.25,item.z))sceneFlameAnchors.push(flameAnchorFromPose(pose,originX,originZ,item.x*19+item.z*13));
      heldRenderer.draw(item.id,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose),showEdge?(item.death?(targeted?4:3.2):(targeted?2.8:2.1))*dropOutlineScale:0,item.death===true);
      if(showLabel){
        const point=projectDrop(pose[12],pose[13]+.30,pose[14],view,projection,width,height);
        if(point&&drops.visibleFrom(item,eye))updateDropLabel(dropLabels++,{...item,count},...point);
      }
      if(++shown>=64)break;
    }
  }
  if(started&&heldRenderer&&drops.mergeFlights.length){
    const time=drops.mergeClock(),point={grounded:false};
    for(const f of drops.mergeFlights){
      sampleMergeFlight(f,time,point);
      const distance=Math.hypot(point.x-eye[0],point.y-eye[1],point.z-eye[2]);
      if(distance>32||distance>2&&!projectDrop(point.x-originX,point.y+.25,point.z-originZ,view,projection,width,height,125))continue;
      const pose=dropPose(point,worldTime,originX,originZ);
      heldRenderer.draw(point.id,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose),1.8*dropOutlineScale,f.death);
      if(annotated&&f.moved>1&&dropLabels<18&&distance<14){
        const label=projectDrop(pose[12],pose[13]+.26,pose[14],view,projection,width,height);
        if(label&&drops.visibleFrom(point,eye))updateDropLabel(dropLabels++,{count:f.moved,death:f.death},...label);
      }
    }
  }
  if(chestFlights.length){
    const now=performance.now();
    for(let i=chestFlights.length-1;i>=0;i--){
      const f=chestFlights[i],t=(now-f.start)/f.duration;
      if(now>=f.end){chestFlights.splice(i,1);continue;}
      if(t<0||!started||!heldRenderer)continue;
      const [a,b,c]=f.pos,[x,y,z]=stationDisplayWorld(f.vessel,a+.5,b+.92,c+.5);
      if(Math.hypot(x-eye[0],y-eye[1],z-eye[2])>26)continue;
      const u=f.deposit?t:1-t;
      const arc=4*u*(1-u),m=f.actor;
      f.x=m.x+(x-m.x)*u;
      f.y=(m.y+.88)*(1-u)+y*u+arc*(f.calm ? .12 : .68+.22*f.lane);
      f.z=m.z+(z-m.z)*u;
      if(t<1&&Math.hypot(f.x-eye[0],f.y-eye[1],f.z-eye[2])>=.55){
        const pose=dropPose(f,f.calm?0:t*2,originX,originZ);
        heldRenderer.draw(f.id,projection,view,pose,atlasTexture,lighting,equipmentLighting(pose),1.4*dropOutlineScale,false);
      }
    }
  }
  if(started&&chestNotices.length&&hudVisible&&ui.inventory.hidden){
    const now=performance.now(),placed=[];
    for(const f of chestNotices){
      if(f.end===null||now>=f.end||dropLabels>=18)continue;
      const [a,b,c]=f.pos,[x,y,z]=stationDisplayWorld(f.vessel,a+.5,b+1.14,c+.5);
      if(Math.hypot(x-eye[0],y-eye[1],z-eye[2])>26)continue;
      const point=projectDrop(x-originX,y,z-originZ,view,projection,width,height);
      if(!point||!drops.visibleFrom({x,y,z},eye))continue;
      const [px,py]=point,u=(now-f.start)/(f.end-f.start),fade=Math.min(1,u/.07,(1-u)/.22);
      const half=Math.max(44,f.transferLabel.length*5.5+27);
      let sy=py-8-u*(f.calm?10:22);
      for(let i=0;i<placed.length;){
        const row=placed[i++];
        if(Math.abs(px-row.x)<half+row.half&&Math.abs(sy-row.y)<30){sy=row.y-30;i=0;}
      }
      if(sy<24)continue;
      placed.push({x:px,y:sy,half});updateDropLabel(dropLabels++,f,px,sy,fade);
    }
  }
  if(started&&mode==='survival'&&(gameOptions.values.deathLootBeam||gameOptions.values.itemLootBeam))deathLootBeam?.draw(drops.groundItems(),eye,originX,originZ,projection,view,gameOptions.values.deathLootBeam,gameOptions.values.itemLootBeam);
  dropLabelRoot.hidden=dropLabels===0;
  for(let i=dropLabels;i<dropLabelPool.length;i++){dropLabelPool[i].style.removeProperty('display');dropLabelPool[i].hidden=true;}

  if(mode==='survival'&&!debugFlight&&gameOptions.values.nightCreatures)drawWallWatcher?.(wallWatcher.eye,projection,view,originX,originZ);
  if(started&&!roomWorld&&signRenderer?.draw(signText.near(eye[0],eye[2]),eye,originX,originZ,projection,view,world.getMeshType,tint[1]))vertexBindingsStale=true;
  drawMiningCracks(projection,view,originX,originZ);
  if(hudVisible&&!currentMob&&!currentWild&&!currentDrop){
    const darkness=currentTarget?caveBlackoutAt(darkWave,currentTarget.x+.5,currentTarget.y+.5,currentTarget.z+.5):0;
    if(!currentTarget?.portal&&(!guidedBlock||!currentTarget||guidedBlock.x!==currentTarget.x||guidedBlock.y!==currentTarget.y||guidedBlock.z!==currentTarget.z))
      drawOutline(currentTarget,projection,view,originX,originZ,1-darkness,currentTarget?.cell?.locked?[1,.67,.32]:undefined);

  }
  if(hudVisible&&mode==='survival'&&playing&&!debugFlight&&drawCraftLinks){
    const aimed=!currentMob&&!currentWild&&!currentDrop&&!currentTarget?.portal&&!currentTarget?.platform&&currentTarget;
    const main=selectedVisual(),holdingChest=isChest(main)||isChest(offhandItem());
    const aimedTable=aimed&&stationItem(getBlock(aimed.x,aimed.y,aimed.z)?.type)==='crafting_table'&&
      caveBlackoutAt(darkWave,aimed.x+.5,aimed.y+.5,aimed.z+.5)<.84;
    if(holdingChest||aimedTable){
      const scale=gl.drawingBufferWidth/Math.max(1,canvas.clientWidth||gl.drawingBufferWidth);
      const revision=world.craftingRangeRevision,time=(performance.now()%250000)/1000;
      if(aimedTable){
        drawCraftLinks(aimed,world.craftingChestsNear(aimed.x,aimed.y,aimed.z),world.getMeshType,projection,view,originX,originZ,
          scale,time,holdingChest?null:craftRingGround,CRAFTING_CHEST_RADIUS,revision);
      }
      if(holdingChest){
        const hit=aimed&&getBlock(aimed.x,aimed.y,aimed.z);
        let spot=aimed&&(isReplaceableCover(hit?.type)?aimed:aimed.previous);
        if(spot){
          const {x,y,z}=spot,existing=getBlock(x,y,z);
          if(!inBuildRange(y)||existing&&!isReplaceableCover(existing.type)||blockIntersectsPlayer(x,y,z,'chest'))spot=null;
        }
        const tables=world.craftingTablesNear(player.x,player.y,player.z),reach=CRAFTING_CHEST_RADIUS+8;
        let covered=false;
        for(const table of tables){
          const inside=!!spot&&inCraftRange(table,spot);
          if(!inside&&craftDistance2(player,table)>reach*reach)continue;
          covered||=inside;
          drawCraftLinks(table,noCraftLinks,world.getMeshType,projection,view,originX,originZ,
            scale,time,craftRingGround,CRAFTING_CHEST_RADIUS,revision,inside?2:1);
        }
        if(spot){
          drawOutline({...spot,type:'chest',bounds:worldFurnitureBounds('chest')},projection,view,originX,originZ,
            .82,covered?[.47,1,.61]:[1,.69,.32]);
        }
      }
    }
  }
  if(portrait&&avatar){
    const yaw=Math.atan2(eye[0]-portrait.x,portrait.z-eye[2])+.15+(window.wildgridHomeAvatar?.worldYaw()??0);
    const actor={x:portrait.x-originX,y:portrait.y,z:portrait.z-originZ,yaw,facingYaw:yaw,
      headYaw:0,headPitch:0,pitch:0,armSwing:0,leftArmSwing:0,grounded:true,airPose:'idle',moving:false};
    if(blobShadows){
      appendBlob(blobShadows.rows,portrait.x,portrait.y,portrait.z,.49,originX,originZ,
        (x,y,z)=>solidBlock(getBlock(x,Math.floor(y)-1,z))&&!solidBlock(getBlock(x,Math.floor(y),z))?Math.floor(y):NaN,.73);
      blobShadows.draw(projection,view);
    }
    avatar.draw(projection,view,actor,previewClock,true,false,0,lighting);
    const feet=projectDrop(actor.x,actor.y,actor.z,view,projection,width,height,width);
    const head=projectDrop(actor.x,actor.y+2.35,actor.z,view,projection,width,height,width);
    if(feet&&head){
      // The general label helper assumes a centered lens; account for the
      // portrait's off-center projection when sizing the transparent handle.
      const top=Math.min(feet[1],head[1])+height*projection[9]*.5;
      const bottom=Math.max(feet[1],head[1])+height*projection[9]*.5;
      const span=Math.max(52,bottom-top),half=Math.max(28,Math.min(width*.22,span*.35));
      const x=feet[0]-width*projection[8]*.5;
      window.wildgridHomeAvatar?.placeTurn([Math.max(0,x-half),Math.max(0,top-8),Math.min(width,x+half),Math.min(height,bottom+8)]);
    }else window.wildgridHomeAvatar?.placeTurn(null);
  }else window.wildgridHomeAvatar?.placeTurn(null);
  if(drawLocal&&!isolatedHands&&!riderVisual?.hidden){
    // A single depth-tested avatar and equipment path for both views.
    // Only its own head is omitted from FPS color; the shadow uses the full pose.
    const shadow=localPlayer.roofReadable?null:lighting;
    // Full-body view is still optional. Move only its local render proxy and
    // held-item transforms backward to preserve leg visibility. The optical
    // pivot, aim, player, shadow and remote model never translate with yaw.
    const offset=bodyFirstPerson?firstBodyOffset:null;
    const body=offset?{...localPlayer,x:localPlayer.x+offset[0],z:localPlayer.z+offset[1]}:localPlayer;
    const displayPose=pose=>{if(!pose||!offset)return pose;const m=new Float32Array(pose);m[12]+=offset[0];m[14]+=offset[1];return m;};
    if(!eyeClamped)avatar?.draw(projection,view,body,previewClock,!player.moving&&player.grounded,player.moving&&player.grounded,
      gaitWeight,playerModel?.native&&!cpmWorldLight?null:shadow,bodyFirstPerson?rebase(eye):null);
    const shownMain=displayPose(mainPose),shownOff=displayPose(offPose);
    if(shownMain)heldRenderer.draw(rightItem,projection,view,shownMain,atlasTexture,shadow,localPlayer.roofReadable?localPlayer:equipmentLighting(shownMain));
    if(shownOff)heldRenderer.draw(leftItem,projection,view,shownOff,atlasTexture,shadow,localPlayer.roofReadable?localPlayer:equipmentLighting(shownOff));
    if(allowFlame&&!underwater){
      if(shownMain&&rightItem==='torch')sceneFlameAnchors.unshift(flameAnchorFromPose(shownMain,originX,originZ,51));
      if(shownOff&&leftItem==='torch')sceneFlameAnchors.unshift(flameAnchorFromPose(shownOff,originX,originZ,87));
    }
  }
  roomActors?.draw();
  if(playerNpcs.length){drawPlayerNpcs(projection,view,originX,originZ,eye,lighting,actorLightProbe,mobInView,sky,equipmentLighting);drawNpcPaths(projection,view,originX,originZ);}
  paintNpcOverhead(view,projection,originX,originZ,eye,mobInView);
  const marker=actionLock&&actionOrbit&&!bodyFirstPerson&&playing&&hudVisible&&!liveWorldMenu()&&projectName(view,projection,...rebase([actionLock.x,actionLock.y+(actionLock.day?.8:1.52),actionLock.z]));
  actionReticle.hidden=!marker;if(marker){actionReticle.style.left=marker[0]+"%";actionReticle.style.top=marker[1]+"%";}
  if(started&&mode==='survival'){
    const signs=world.caveSignsNear(chunkCoord(eye[0]),chunkCoord(eye[2]));
    // A glyph above the altar is visible to an attuned player even while the wave passes over it.
    const r=currentTarget&&!currentTarget.platform?targetRitual(currentTarget,getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type):null;
    const rune=r&&ritualAttuned()&&!ritualOpen(r,world.getMeshType)?[{kind:'rune',x:r.altar[0],y:r.altar[1]+.74,z:r.altar[2],phase:0}]:null;
    if(rune)drawCavePhenomena?.(rune,projection,view,originX,originZ,eye,worldTime,null);
    drawCavePhenomena?.(signs,projection,view,originX,originZ,eye,worldTime,darkWave);
    if(echoLanternHeld()){
      drawCavePhenomena?.(echoSigns(eye),projection,view,originX,originZ,eye,worldTime,darkWave);
      const t=currentTarget;
      if(t&&!t.platform&&world.getMeshType(t.x,t.y,t.z)===WARD){
        drawCavePhenomena?.([{kind:'rune',x:t.x,y:t.y+.74,z:t.z,phase:0}],projection,view,originX,originZ,eye,worldTime,darkWave);
      }
    }
  }
  if(drawFragments&&(fragments.pieces.length||allowFlame)){
    const before=measureFrame?performance.now():0;
    const flames=allowFlame?worldFlames.build([...sceneFlameAnchors,...nearbyFlames(eye)],worldTime,lowEffects()):[];
    drawFragments(fragments.pieces,projection,view,pixelHeight,originX,originZ,atlasTexture,flames);
    if(measureFrame)debrisMs+=performance.now()-before;
  }
  if(liquids.length){
    gl.useProgram(voxelProgram);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlasTexture);
    gl.uniform1f(u.uPlanar,reflected?1:0);gl.uniform1f(u.uMirrorY,mirrorY??0);
    gl.uniform1f(u.uWaterLodEdge,showVista&&!underwater?(range-.5)*16:0);
    gl.uniform1f(u.uClouds,cloudMode);gl.uniform1f(u.uCloudBase,cloudHeight);gl.uniform1i(u.uCloudField,5);gl.uniform1f(u.uWaterReflections,waterMode);
    gl.uniform2f(u.uFrameSize,pixelWidth,pixelHeight);
    gl.uniform3fv(u.uReflectionEye,rebase(eye));gl.uniform3fv(u.uCloudEye,cloudEye);
    gl.uniform3fv(u.uWaterZenith,visualSky.zenith);gl.uniform3fv(u.uWaterSun,visualSky.sun);
    gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,reflected??atlasTexture);
    gl.activeTexture(gl.TEXTURE0);
    // One color/depth submission. Deep water is opaque, and nearby shore
    // pixels blend once with the scene without matching a separate depth pass.
    gl.uniform1f(u.uLiquid,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(true);gl.depthFunc(gl.LESS);
    const d2=c=>(c.originX+8-eye[0])**2+(c.originZ+8-eye[2])**2;
    liquids.sort((a,b)=>d2(a)-d2(b));
    for(const c of liquids)drawChunk(c,true);
    gl.disable(gl.BLEND);gl.uniform1f(u.uLiquid,0);
  }
  if(mobFog&&drawSwimMotes&&swimMotes.motes.length){
    // Show outdoor pixels through the clear window, never inside the dry cabin.
    drawSwimMotes(swimMotes.motes,projection,view,originX,originZ,mobFog,
      reducedDamageMotion.matches?seconds*.56:seconds,cabinView?visibleExteriorMote:null);
  }
  for(const {id,pose,lit,omit,warpClip} of cabinGlass)heldRenderer.draw(id,projection,view,pose,atlasTexture,lighting,lit,0,false,pilotGlowAtlas,omit,null,warpClip);
  if(platformDemo?.leaks?.length&&Math.hypot(platformDemo.x-eye[0],platformDemo.y-eye[1],platformDemo.z-eye[2])<90){
    renderVehicleLeaks??=makeVehicleLeakRenderer(gl,createProgram);
    renderVehicleLeaks(platformDemo,projection,view,originX,originZ,worldTime);
  }
  weatherParticles=useWeather&&drawPrecipitation?drawPrecipitation({projection,view,eye,ox:originX,oz:originZ,
    dt:simulationRunning()?cameraDt:0,rain:weather.rain,snow:weather.snow,
    daylight:Math.max(.20,Math.min(1,.32+visualSky.tint[1]*.65)),underwater:underwater||cabinView,mobile:!!touch?.enabled,roofAt:weatherSample.canSnow?snowPrecipitationRoof:precipitationRoof}):0;
  if(weatherParticles)vertexBindingsStale=true;
  drawOreSense(projection,view,originX,originZ);
  const buildPlan=refreshBuildGuide();
  drawBuildLineGuide(projection,view,originX,originZ,buildPlan);
  drawBuildingPlacement(projection,view,originX,originZ,buildPlan);
  drawRigGuide(projection,view,originX,originZ);
  drawRigIssue(projection,view,originX,originZ);
  drawWheelPreview(projection,view,originX,originZ);
  drawHelmHologram(view,projection,eye,originX,originZ,width,height);
  if(storageMark&&started&&playing&&hudVisible&&mode==='survival'&&!roomWorld&&storageMark.worldId===(activeWorld?.id??null)){
    const {row,until}=storageMark,left=until-performance.now();
    if(left<=0||!isChest(world.getMeshType(row.x,row.y,row.z)))storageMark=null;
    else{
      const depth=gl.isEnabled(gl.DEPTH_TEST);
      gl.disable(gl.DEPTH_TEST);drawOutline(row,projection,view,originX,originZ,Math.min(.95,left/700),[1,.76,.28]);if(depth)gl.enable(gl.DEPTH_TEST);
    }
  }
  if(underwater&&!cabinView&&gameOptions.values.underwaterWaves)drawWaterDistortion?.(pixelWidth,pixelHeight,seconds,
    (reducedDamageMotion.matches?.00115:mobile?.00165:.00265)*Math.min(1,Math.max(0,waterSky-eye[1])/.46));
  if(drawLocal&&isolatedHands&&!isDead()&&!riderVisual?.hidden)drawFirstPersonLoadout(fpMode,avatar,perspective(touchVerticalFov(width/height,touch?.portrait),width/height,.08,WORLD_CEILING+128),width/height,
    handProgress,combo,localPlayer,mainPose,offPose);
  setRenderCaveBlackout(gl,null);
  const dollAllowed=started&&playing&&hudVisible&&ui.pause.hidden&&!liveWorldMenu()&&!debugFlight&&!rigPick&&!isDead()&&!riderVisual?.hidden&&!!avatar;
  const dollActive=player.sprinting||player.sneaking||creativeFlying||player.gliding||!!climbPose||actionDodge.active||
    ['swim','retroswim','flight','creativeflight','glide'].includes(player.airPose);
  if(paperDollVisibility.visible(gameOptions.values.paperDoll,dollAllowed,dollActive,previewClock*.001))
    drawPaperDoll(avatar,localPlayer,width,height,pixelWidth,pixelHeight,rightItem,leftItem);
  if(contact){contactShadows.finish();vertexBindingsStale=true;}
  // When a viewpoint is embedded, never show the other side of the world.
  // The void swimmer gets its own occluded vision pass, not an X-ray view:
  // only its original model is rendered in the dark field.
  if(started&&!inventoryPreview&&(cameraGuard.blocked||voidSwimmer?.alpha>.005&&drawVoidSwimmer)){
    gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.depthMask(true);
    gl.clearColor(.013,.009,.019,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(voidSwimmer?.alpha>.005)drawVoidSwimmer?.(voidSwimmer,projection,view,originX,originZ,!touch?.enabled);
    vertexBindingsStale=true;
  }
  if(inventoryPreview)window.wildgridHomeAvatar.draw({gl,avatar,lookAt,projection:paperDollProjection,time:previewClock,actor:localPlayer,stats:mode==='survival'&&!ui.inventory.hidden?{health:vitals.health,maxHealth:MAX_HEALTH,food:vitals.food,maxFood:MAX_FOOD,guard:survival.guard*100/GUARD_STEPS}:null});
}

const FP_VIEW_IDENTITY=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function firstPersonLoadout(mode,avatar,progress,combo,aspect,visual,mainPose,offPose){
  const arms=mode==='arms';
  // Native CPM models do not export a standalone camera-space arm mesh.
  const armSource=avatar?.drawHeldArm?avatar:skinRenderer??vanillaHand;
  const result=[];
  for(const [left,eq,pose] of [[false,equip,mainPose],[true,offEquip,offPose]]){
    const item=pose?(left?visual.leftItem:visual.rightItem):null;
    const arm=arms&&!!armSource&&(!left||!!item);
    if(!arm&&!item)continue;
    const swing=offhandSwing===left?progress:1;
    const frame=firstHeldRig(swing,visual.eatPose?.left===left?0:eq.lower,0,handAction,item,left,aspect,left?0:combo,!!playerModel,visual.crossbowPose,visual.bowPose);
    const guard=activeMeleeGuard(),heldUse=guard??(weaponUse?.guard?null:weaponUse);
    if(item!=='bow'&&item!=='crossbow'&&heldUse?.id===item&&left===(heldUse.hand==='offhand')){
      const t=heldUse.guard||item==='shield'?1:Math.min(1,(performance.now()-heldUse.at)/(chargeTime(item)*1000));
      for(const m of [frame.arm,frame.item]){
        m[12]+=(left?1:-1)*.21*t;m[13]+=(item==='shield'||heldUse.guard?.28:.12)*t;m[14]-=.055*t;
      }
    }
    result.push({left,item,arm,frame,armSource});
  }
  return result;
}
function drawFirstPersonLoadout(mode,avatar,projection,aspect,progress,combo,visual,mainPose,offPose){
  const layers=firstPersonLoadout(mode,avatar,progress,combo,aspect,visual,mainPose,offPose);
  if(!layers.length)return;
  // Own depth pass, after the scene: keeps viewmodel arms out of terrain and each other.
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
  const anchors=[];
  for(const {left,item,arm,frame,armSource} of layers){
    if(arm)armSource.drawHeldArm(projection,previewClock,frame.arm,left,visual.warpTint);
    if(item)heldRenderer?.draw(item,projection,FP_VIEW_IDENTITY,frame.item,atlasTexture,null,{ambientLight:visual.ambientLight});
    if(item==='torch'&&gameOptions.values.debrisQuality!=='off'&&!ambientWaterAt(player.x,player.y+player.eyeHeight,player.z))
      anchors.push(flameAnchorFromPose(frame.item,0,0,left?87:51));
  }
  if(anchors.length&&drawFragments){
    setRenderCaveBlackout(gl,null);
    drawFragments([],projection,FP_VIEW_IDENTITY,gl.drawingBufferHeight,0,0,atlasTexture,viewFlames.build(anchors,worldTime,lowEffects()));
  }
}

function drawPaperDoll(avatar,visual,width,height,pixelWidth,pixelHeight,rightItem,leftItem){
  // Draw on the same canvas after water and first-person layers. Clear only
  // this small depth rect so scene color and the rest of the frame stay intact.
  const box=paperDollViewport(width,height,pixelWidth,pixelHeight,!!touch?.enabled);
  const wide=Math.abs(visual.glideTilt??0)>.42||visual.airPose==='swim'||visual.airPose==='retroswim';
  const focus=wide?.86:.94;
  const view=lookAt([-2.45,focus+1.05,-4.35],[0,focus,0],[0,1,0]);
  const projection=paperDollProjection(box.aspect,wide);
  const actor={...visual,x:0,y:0,z:0,yaw:0,facingYaw:0,
    shadeVeil:0,hurtTint:visual.hurtTint,warpTint:0,pointLights:null,ambientLight:null,actorDaylight:null};
  gl.enable(gl.SCISSOR_TEST);gl.scissor(box.x,box.y,box.width,box.height);
  gl.viewport(box.x,box.y,box.width,box.height);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
  try{
    avatar.draw(projection,view,actor,previewClock,!player.moving&&player.grounded,player.moving&&player.grounded,gaitWeight,null);
    for(const [left,item,holding,lower] of [[false,rightItem,actor.rightHolding,equip.lower],[true,leftItem,actor.leftHolding,offEquip.lower]]){
      if(!item||!holding)continue;
      const pose=thirdHeldPose(actor,left?null:avatar.handBone?.(),lower,avatar.heldHand?.(left),left,item,!playerModel);
      if(pose)heldRenderer?.draw(item,projection,view,pose,atlasTexture,null);
    }
  }finally{gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,pixelWidth,pixelHeight);}
}

function cycleView() {
  if(!started||worldLoad)return;
  const leaveForced=helmCamera?.forced&&viewMode===0;
  helmCamera=null;
  if(!leaveForced)viewMode = 1 - viewMode;
  actionOrbitFacing.reset();
  if(!viewMode){actionLock=null;actionOrbitBefore=false;}
  if (viewMode) orbitDistance=orbitClose?1.70:4.2;
  const names = ['First person', 'Third person (Orbit)'];
  ui.viewButton.textContent = `F5 · ${names[viewMode]}`;
  if (viewMode && !playerModel && !vanillaHand) showToast(modelLoading ? 'Model is still loading' : playerModelError);
  else showToast(names[viewMode]);
}


function openAvatarMenu(){
  if(avatarDialog.open||gameOptions.isOpen||animationMenu.open)return;
  avatarReturnFocus=document.activeElement;
  avatarResume=started&&playing&&!isDead();
  playing=false;pressed.clear();stopMining();mouseDragging=false;
  avatarDialog.showModal();
  void refreshRoomModelPicker();
  void loadSkinCards();
  if(!playerModel)prewarmNativeWorld();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  touch?.sync();
  avatarDone.focus({preventScroll:true});
}
function closeAvatarMenu(){
  if(!avatarDialog.open)return;
  avatarDialog.close();pressed.clear();
  const resume=avatarResume&&started&&!isDead()&&ui.pause.hidden&&ui.inventory.hidden;
  avatarResume=false;
  if(resume){playing=true;canvas.focus();requestPointer();}
  else if(avatarReturnFocus?.isConnected)avatarReturnFocus.focus({preventScroll:true});
  avatarReturnFocus=null;touch?.sync();
}
function cpmGearInput(){
  const realArmor=started&&mode==='survival'?survival.armorMask:0;
  return (cpmElytra.checked?1:0)|(cpmArmor.checked?2:0)|(cpmEyeGlow.checked?4:0)|(realArmor<<4);
}
function restoreDefaultAppearance({cancelLoad=true,forget=true,quiet=false}={}){
  if(forget)void forgetAvatar().catch(error=>console.warn('Could not clear saved appearance',error));
  if(cancelLoad){modelDownload?.abort();modelDownload=null;modelLoadGeneration++;modelLoading=false;}
  const previous=playerModel;playerModel=null;previous?.dispose();parkedCpm.clear();void updateCpmSkin();
  playerModelError=null;modelAnimation=-1;modelPose=-1;sharedLibraryModel=null;syncRoomAppearance();
  posePicker.value='-1';posePicker.textContent='CPM animations (Alt+G)';
  cpmLook.hidden=true;cpmGear.hidden=true;cpmArmor.checked=false;cpmEyeGlow.checked=false;
  for(const status of ui.modelStatuses){
    status.textContent=vanillaModelRenderer?'Wearing '+vanillaModelRenderer.modelId+'.':wornSkin?'Wearing '+(wornSkin.name??skinLabel(wornSkin.ref))+'.':'Default explorer appearance is active.';
    delete status.dataset.loadMode;delete status.dataset.loadMs;
  }
  updateSkinCards();
  if(!quiet)showToast(wornSkin?'Returned to '+(wornSkin.name??skinLabel(wornSkin.ref)):'Default appearance restored');
}
// Project the six skin cuboids with the standard 64px body and outer-layer UVs.
function createSkinViewer(canvas,fetchSkin){
  const ctx=canvas.getContext('2d');
  let yaw=-.42,drag=null,bitmap=null,current=null;
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if(!bitmap)return;
    ctx.imageSmoothingEnabled=false;
    const c=Math.cos(yaw),s=Math.sin(yaw),faces=[];
    function point(x,y,z){
      const depth=x*s+z*c;
      return [160+14*(x*c-z*s),250+14*(y*.989+depth*.145),depth*.989-y*.145];
    }
    function cube(x,y,z,w,h,d,u,v,ou,ov){
      for(const pad of [0,w===8&&h===8?.5:.24]){
        const X=x+w+pad,Y=y+h+pad,Z=z+d+pad;
        const l=x-pad,t=y-pad,b=z-pad;
        function face(a,r,down,tx,ty,tw,th,shade){
          const p=point(...a),q=point(...r),k=point(...down);
          if((q[0]-p[0])*(k[1]-p[1])-(k[0]-p[0])*(q[1]-p[1])<=0)return;
          faces.push({p,q,k,depth:(q[2]+k[2])*.5,tx:tx+(pad?ou:u),ty:ty+(pad?ov:v),tw,th,shade});
        }
        face([l,t,Z],[X,t,Z],[l,Y,Z],d,d,w,h,1);
        face([X,t,b],[l,t,b],[X,Y,b],2*d+w,d,w,h,.92);
        face([l,t,b],[l,t,Z],[l,Y,b],0,d,d,h,.81);
        face([X,t,Z],[X,t,b],[X,Y,Z],d+w,d,d,h,.87);
        face([l,t,b],[X,t,b],[l,t,Z],d,0,w,d,1.08);
      }
    }
    cube(-4,-16,-4,8,8,8,0,0,32,0);
    cube(-4,-8,-2,8,12,4,16,16,16,32);
    cube(-8,-8,-2,4,12,4,40,16,40,32);
    cube(4,-8,-2,4,12,4,32,48,48,48);
    cube(-4,4,-2,4,12,4,0,16,0,32);
    cube(0,4,-2,4,12,4,16,48,0,48);
    for(const {p,q,k,tx,ty,tw,th,shade} of faces.sort((a,b)=>a.depth-b.depth)){
      ctx.save();
      ctx.setTransform((q[0]-p[0])/tw,(q[1]-p[1])/tw,(k[0]-p[0])/th,(k[1]-p[1])/th,p[0],p[1]);
      ctx.filter='brightness('+shade+')';
      ctx.drawImage(bitmap,tx,ty,tw,th,0,0,tw,th);
      ctx.restore();
    }
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,x:e.clientX,yaw};
  };
  canvas.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    yaw=drag.yaw-(e.clientX-drag.x)*Math.PI*2/canvas.clientWidth;
    draw();
  };
  canvas.onlostpointercapture=()=>{drag=null;};
  canvas.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
    e.preventDefault();
    yaw=e.key==='Home'?0:yaw+(e.key==='ArrowLeft'?1:-1)*Math.PI/8;
    draw();
  };
  return async ref=>{
    if(current===ref)return;
    current=ref;
    try{
      const next=await createImageBitmap(await fetchSkin(ref));
      if(ref!==current){next.close();return;}
      bitmap?.close();
      bitmap=next;
      draw();
    }catch{if(current===ref){current=null;bitmap?.close();bitmap=null;draw();}}
  };
}
let showPresetSkin;
function updateSkinCards(){
  const active=playerModel?(cpmSkinToggle.checked?(cpmSkinChoice?.ref??wornSkin?.ref??DEFAULT_SKIN):null):vanillaModelRenderer?null:(wornSkin?.ref??DEFAULT_SKIN);
  showPresetSkin?.(active??DEFAULT_SKIN);
  for(const b of document.querySelectorAll('[data-skin-preset]'))b.setAttribute('aria-pressed',String(b.dataset.skinPreset===active));
}
let skinCardsReady=false;
async function loadSkinCards(){
  if(skinCardsReady)return;
  skinCardsReady=true;
  const slots=document.querySelector('#skin-presets');

  showPresetSkin=createSkinViewer(document.querySelector('#skin-turntable'),fetchSkin);
  let index=0;
  for(const [ref,name] of Object.entries(SKIN_PRESETS)){
    const button=document.createElement('button');
    button.type='button';
    button.className='skin-card';
    button.dataset.skinPreset=ref;
    button.title=name;
    button.textContent=name;
    button.setAttribute('aria-label',name);
    button.style.setProperty('--skin-x',(index%25)*100/24+'%');
    button.style.setProperty('--skin-y',Math.floor(index/25)*100/19+'%');
    button.addEventListener('click',()=>void wearSkin({ref}));
    slots.append(button);
    index++;
  }
  updateSkinCards();
}
const skinStatus=document.querySelector('#skin-status');
function setSkinStatus(message,error=false){
  skinStatus.dataset.error=String(error);skinStatus.textContent=message;
}
const cpmSkinToggle=document.querySelector('#cpm-use-player-skin');
const cpmSkinStatus=document.querySelector('#cpm-player-skin-status');
const cpmSkinChoiceKey='wildgrid-cpm-player-skin-ref-v1',cpmSkinModeKey='wildgrid-cpm-player-skin-mode-v1';
let cpmSkinChoice=null,cpmSkinGeneration=0;
try {
  cpmSkinToggle.checked=localStorage.getItem(cpmSkinModeKey)==='on';
  const ref=skinReference(localStorage.getItem(cpmSkinChoiceKey));
  if(ref)cpmSkinChoice={ref};
}catch{}
function rememberCpmSkin(choice){
  cpmSkinChoice=choice;
  try{localStorage.setItem(cpmSkinChoiceKey,choice.ref);}catch{}
}
async function updateCpmSkin(){
  const renderer=playerModel,generation=++cpmSkinGeneration;
  const current=()=>renderer===playerModel&&generation===cpmSkinGeneration;
  cpmSkinStatus.textContent='';
  if(!renderer||!cpmSkinToggle.checked){await renderer?.replacePlayerSkin?.(null);return false;}
  const choice=cpmSkinChoice??wornSkin??{ref:DEFAULT_SKIN};
  try{
    const bitmap=await createImageBitmap(await normalizeSkin(choice.blob??await fetchSkin(choice.ref)));
    let rgba;
    try{
      if(!current())return false;
      const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
      rgba=new Uint8Array(ctx.getImageData(0,0,64,64).data);
    }finally{bitmap.close();}
    if(!current())return false;
    const ok=await renderer.replacePlayerSkin?.(rgba);
    if(current())cpmSkinStatus.textContent=ok?'CPM skin: '+(choice.name??skinLabel(choice.ref)):'This model needs one standard 64×64 skin atlas. Its embedded texture stays active.';
    return !!ok;
  }catch{
    if(current())cpmSkinStatus.textContent='Could not load the selected skin.';
    return false;
  }
}
async function wearSkin(choice,{remember=true}={}){
  const revision=++skinApplyRevision;
  try{
    if(remember)setSkinStatus('Preparing skin...');
    if(remember&&playerModel&&cpmSkinToggle.checked){
      rememberCpmSkin(choice);const ok=await updateCpmSkin();
      if(revision===skinApplyRevision)setSkinStatus(ok?'Applied to CPM: '+(choice.name??skinLabel(choice.ref)):'Selected skin saved for a compatible CPM model.',!ok);
      updateSkinCards();return ok;
    }
    const next=choice.ref===DEFAULT_SKIN&&vanillaHand?null:await loadVanillaHand(gl,choice.ref,choice.blob);
    if(revision!==skinApplyRevision){next?.dispose();return false;}
    clearVanillaModel();skinRenderer?.dispose();skinRenderer=next;wornSkin=choice;
    if(remember||!cpmSkinChoice)rememberCpmSkin(choice);
    restoreDefaultAppearance({forget:false,quiet:true});
    const name=choice.name??skinLabel(choice.ref);
    setSkinStatus('Wearing '+name+'.');
    if(remember)try{await rememberSkinAvatar(choice);}
    catch{if(revision===skinApplyRevision)setSkinStatus('Wearing '+name+', but this browser could not save it.',true);}
    return true;
  }catch(error){if(revision===skinApplyRevision)setSkinStatus(error.message||'Could not wear this skin.',true);return false;}
}
const vanillaModelStatus=document.querySelector('#vanilla-model-status');
function setVanillaModelStatus(message,error=false){
  vanillaModelStatus.textContent=message;vanillaModelStatus.dataset.error=String(error);
}
function clearVanillaModel(){
  vanillaModelRenderer?.dispose();vanillaModelRenderer=null;
  document.querySelector('#vanilla-model-reset').disabled=true;
  setVanillaModelStatus('');
}
async function wearVanillaModel(file,{remember=true,skin=wornSkin}={}){
  const revision=++skinApplyRevision,generation=modelLoadGeneration;
  try{
    setVanillaModelStatus('Preparing model...');
    const project=await openVanillaModel(file,skin);
    const renderer=await loadCpmRenderer(gl,project,{vanillaBody:true,vanillaPose:true});
    if(revision!==skinApplyRevision||generation!==modelLoadGeneration){renderer.dispose();if(revision===skinApplyRevision)setVanillaModelStatus('');return;}
    clearVanillaModel();
    if(skin!==wornSkin){skinRenderer?.dispose();skinRenderer=null;}
    wornSkin=skin;
    vanillaModelRenderer=renderer;
    restoreDefaultAppearance({forget:false,quiet:true});
    document.querySelector('#vanilla-model-reset').disabled=false;
    const n=project.config.vanillaModel.clips.size;
    const label='Wearing '+project.config.modelId+'. '+(n?n+' Blockbench clips active.':project.hasAnimations?'No recognized clip names; using game poses.':'Using game poses.');
    setVanillaModelStatus(label);
    if(remember)try{await rememberVanillaAvatar(file,skin);}catch{if(revision===skinApplyRevision)setVanillaModelStatus(label+' This browser could not save it.',true);}
  }catch(error){if(revision===skinApplyRevision)setVanillaModelStatus(error.message||'Could not load the model.',true);}
}
function bindAvatarMenu(){
  bindSkinGallery({wearSkin,setStatus:setSkinStatus});
  const vanillaFile=document.querySelector('#vanilla-model-file');
  document.querySelector('#vanilla-model-import').addEventListener('click',()=>vanillaFile.click());
  vanillaFile.addEventListener('change',()=>{const file=vanillaFile.files[0];vanillaFile.value='';if(file)void wearVanillaModel(file);});
  document.querySelector('#vanilla-model-reset').addEventListener('click',()=>{
    ++skinApplyRevision;clearVanillaModel();
    if(wornSkin)void wearSkin(wornSkin);else restoreDefaultAppearance();
  });
  document.querySelector('#vanilla-model-template').addEventListener('click',async()=>{
    try{
      const png=await fetchSkin(DEFAULT_SKIN);
      const reader=new FileReader();
      const source=await new Promise((resolve,reject)=>{reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(reader.error);reader.readAsDataURL(png);});
      const url=URL.createObjectURL(new Blob([JSON.stringify(vanillaRigTemplate(source),null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='Wildgrid-Vanilla-Animated.bbmodel';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
    }catch{setVanillaModelStatus('Could not create the rig template.',true);}
  });
  cpmSkinToggle.addEventListener('change',()=>{
    try{localStorage.setItem(cpmSkinModeKey,cpmSkinToggle.checked?'on':'off');}catch{}
    setSkinStatus('');updateSkinCards();void updateCpmSkin();
  });
  for(const b of document.querySelectorAll('[data-model-menu]'))b.addEventListener('click',openAvatarMenu);
  avatarDone.addEventListener('click',closeAvatarMenu);
  avatarDialog.addEventListener('cancel',e=>{e.preventDefault();closeAvatarMenu();});
  const form=document.querySelector('#skin-lookup'),input=document.querySelector('#skin-player-name');
  const found=document.querySelector('#skin-found'),wear=document.querySelector('#skin-wear');
  const findButton=form.querySelector('button');
  let candidate=null,lookup=null;
  input.addEventListener('input',()=>{
    lookup?.abort();lookup=null;findButton.disabled=false;found.hidden=true;candidate=null;setSkinStatus('');
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    lookup?.abort();const request=new AbortController();lookup=request;
    const stop=setTimeout(()=>request.abort(),16000);
    found.hidden=true;candidate=null;findButton.disabled=true;setSkinStatus('Looking up Minecraft Java skin...');
    try{
      const result=await findMinecraftSkin(input.value.trim(),request.signal);
      const preview=await drawSkinPreview(result.blob,result.ref);
      if(lookup!==request)return;
      preview.setAttribute('aria-hidden','true');
      document.querySelector('#skin-preview').replaceChildren(preview);
      document.querySelector('#skin-found-name').textContent=result.name;
      document.querySelector('#skin-fit').textContent=skinIsSlim(result.ref)?'Slim arms (3 px)':'Classic arms (4 px)';
      candidate=result;found.hidden=false;setSkinStatus('');
    }catch(error){
      if(lookup===request)setSkinStatus(request.signal.aborted?'The skin lookup timed out. Try again.':error.message||'Skin unavailable.',true);
    }finally{
      clearTimeout(stop);
      if(lookup===request){lookup=null;findButton.disabled=false;}
    }
  });
  wear.addEventListener('click',async()=>{
    if(!candidate)return;
    wear.disabled=true;try{await wearSkin(candidate);}finally{wear.disabled=false;}
  });
  avatarDefault.addEventListener('click',()=>{
    ++skinApplyRevision;clearVanillaModel();skinRenderer?.dispose();skinRenderer=null;wornSkin=null;
    restoreDefaultAppearance();setSkinStatus('');
  });
}
let modelDownload;
const parkedCpm=createModelParking();
let roomPickerRevision=0,roomPickerRows=[];
async function refreshRoomModelPicker(){
  const select=document.querySelector('#room-model-select'), use=document.querySelector('#room-model-use'), remove=document.querySelector('#room-model-remove'), save=document.querySelector('#room-model-download');
  const room=roomWorld, revision=++roomPickerRevision;
  const previous=select.value;
  select.disabled=true;use.disabled=true;remove.disabled=true;save.disabled=true;
  select.replaceChildren(new Option(room?'Loading room models…':'No room uploads',''));
  roomPickerRows=[];
  if(!room)return;
  try{
    const rows=await room.listSharedModels();
    if(roomWorld!==room||revision!==roomPickerRevision)return;
    roomPickerRows=rows.filter(v=>sharedUpload(v?.model)&&typeof v.name==='string');
    select.replaceChildren(new Option(roomPickerRows.length?'Choose a room model':'No room uploads yet',''),...roomPickerRows.map(v=>new Option(v.name+' · '+(v.owner===room.member?'You':v.player),v.model)));
    select.value=roomPickerRows.some(v=>v.model===previous)?previous:'';
    select.disabled=!roomPickerRows.length;use.disabled=save.disabled=!select.value;remove.disabled=!roomPickerRows.some(v=>v.owner===room.member);
  }catch{
    if(roomWorld===room&&revision===roomPickerRevision)select.replaceChildren(new Option('Room list unavailable. Press Refresh.',''));
  }
}
async function restoreSavedAppearance(){
  const generation=modelLoadGeneration;
  try{
    const saved=await readSavedAvatar();
    if(!saved||modelLoadGeneration!==generation||playerModel||modelLoading)return;
    if(saved.kind==='skin')await wearSkin(saved,{remember:false});
    else if(saved.kind==='vanilla')await wearVanillaModel(saved.file,{remember:false,skin:saved.skin});
    else if(saved.kind==='library')await openModelFile(null,saved.name);
    else await openModelFile(saved.file);
  }catch(error){console.warn('Could not restore personal appearance',error);}
}
function rememberAppearance(file,libraryName,fromRoom){
  if(fromRoom)return;
  void (libraryName?rememberLibraryAvatar(libraryName):rememberLocalAvatar(file)).catch(error=>{
    console.warn('Appearance could not be stored locally',error);
    if(playerModel?.fileName===file.name)
      for(const status of ui.modelStatuses)status.textContent+=' / Browser did not save this selection.';
  });
}
async function openModelFile(file, libraryName = '', share=false, displayName='', shareOnly=false) {
  if (!file && !libraryName) return;
  const fromRoom=sharedUpload(libraryName);
  const shareRoom=share?roomWorld:null, readRoom=fromRoom?roomWorld:null;
  if(fromRoom&&!readRoom)return;
  if(share&&(!shareRoom||!file||file.size>ROOM_UPLOAD_LIMIT||shareRoom.uploadWait()>0)){
    const message=!shareRoom?'Join a room before sharing.':file?.size>ROOM_UPLOAD_LIMIT?'CPM files shared in a room must be 8 MiB or smaller.':'Wait 5 seconds between shared model uploads.';
    ui.modelStatuses.forEach(status=>{status.textContent=message;});showToast(message);return;
  }
  if(!shareOnly)++skinApplyRevision;
  modelDownload?.abort();
  const download = libraryName||share ? new AbortController() : null;
  modelDownload = download;
  const name = displayName||libraryName||file.name;
  const generation = ++modelLoadGeneration;
  const loadStarted=performance.now();
  modelLoading = true;
  let pendingRenderer=null;
  ui.modelStatuses.forEach(status => { status.textContent = 'Loading ' + name + '…'; });
  try {
    if (libraryName) file = await (fromRoom?readRoom.fetchSharedModel(libraryName,download.signal):fetchLibraryModel(libraryName,download.signal));
    if (generation !== modelLoadGeneration) return;
    if (!/\.(cpmproject|cpmmodel)$/i.test(file.name)) throw new Error('Choose a .cpmproject or .cpmmodel file.');
    const projectFile = /\.cpmproject$/i.test(file.name);
    const active=()=>generation===modelLoadGeneration&&(!shareRoom||roomWorld===shareRoom)&&(!readRoom||roomWorld===readRoom);
    const prepared=await prepareCpmFile(file,active,{background:true,signal:download?.signal});
    if(!active())return;
    if((share||fromRoom)&&projectFile&&!prepared?.entries)throw Error('Could not unpack this CPM project for room sharing (limit: 12 MiB expanded).');
    const sharedName=async()=>{
      if(!shareRoom)return libraryName||null;
      const model=await shareRoom.uploadModel(file,download.signal);
      if(!active()){void shareRoom.discardModel(model).catch(()=>{});return null;}
      void refreshRoomModelPicker();
      return model;
    };
    if(shareOnly){
      await sharedName();
      if(!active())return;
      const message='File shared: '+file.name+' (appearance unchanged)';
      ui.modelStatuses.forEach(status=>{status.textContent=message;});
      showToast(message);return;
    }
    const publish=(renderer,mode)=>ui.modelStatuses.forEach(status=>{
      status.textContent='Loaded: '+(displayName||file.name)+' \u00b7 '+renderer.trackCount+' animation entries';
      status.dataset.loadMode=mode;
      status.dataset.loadMs=(performance.now()-loadStarted).toFixed(1);
    });
    if(prepared&&playerModel?.source===prepared&&playerModel.fileName===file.name) {
      const model=await sharedName();if(!active())return;
      sharedLibraryModel=model;syncRoomAppearance();publish(playerModel,'active');
      rememberAppearance(file,libraryName,fromRoom);
      showToast(file.name+' is already loaded');
      return;
    }
    const cached=parkedCpm.take(prepared,file.name);
    let renderer=cached;
    if(!renderer){
      parkedCpm.clear(); // Never stack retired GPU copies while decoding a third model.
      try {
        renderer = await loadNativeWorldModel(gl, file, active, {prepared,staging:true});
      } catch (error) {
        if (!projectFile || generation !== modelLoadGeneration) throw error;
        const project = await readBrowserCpmProject(file,prepared);
        if(!active())return;
        renderer = await loadCpmRenderer(gl, project);
      }
    }
    if (!active()) { renderer.dispose(); return; }
    pendingRenderer=renderer;
    const model=await sharedName();if(!active())return;
    renderer.source=prepared;renderer.fileName=file.name;
    const previous = playerModel;
    playerModel = renderer;pendingRenderer=null;renderer.publish?.();sharedLibraryModel=model;updateSkinCards();setSkinStatus('');void updateCpmSkin();
    renderer.onGestureEnded?.(index=>{
      if(playerModel!==renderer||modelAnimation!==index)return;
      modelAnimation=-1;posePicker.value='-1';posePicker.textContent='CPM animations (Alt+G)';
      syncRoomAppearance();if(animationMenu.open)paintAnimationMenu();
    });
    playerModelError = null;
    modelAnimation = -1;modelPose=-1;syncRoomAppearance();
    posePicker.value='-1';posePicker.textContent='CPM animations (Alt+G)';
    if(animationMenu.open)paintAnimationMenu();
    cpmLook.hidden=!renderer.native;
    cpmGear.hidden=!(renderer.native&&projectFile);
    cpmArmor.checked=false;
    cpmEyeGlow.checked=false;cpmEyeGlow.closest('label').hidden=!renderer.hasEyeGlow;
    if(previous&&!parkedCpm.put(previous))previous.dispose();
    publish(renderer,cached?'renderer-cache':renderer.cachedEntries?'unpacked-cache':'fresh');
    rememberAppearance(file,libraryName,fromRoom);

    if(shareRoom)showToast('CPM model shared with this room');
    else if(roomWorld&&!libraryName)showToast('Local CPM file stays private. Use Share CPM file to send it to this room.');
    else showToast(`Loaded ${file.name} · press F5 to view`);
  } catch (error) {
    if (generation !== modelLoadGeneration) return;
    const message = error?.message || 'Could not load the CPM model';
    if (!playerModel) playerModelError = message;
    ui.modelStatuses.forEach(status => { status.textContent = `Could not load ${name}: ${message}${playerModel ? ' Previous model remains active.' : ''}`; });
    showToast('Could not load the CPM model');
    console.error('CPM model:', error);
  } finally {
    pendingRenderer?.dispose();
    if (generation === modelLoadGeneration) { modelLoading = false; modelDownload = null; }
  }
}

function playerCollides(x, feetY, z,height=player.sneaking||player.gliding?SNEAK_HEIGHT:PLAYER_HEIGHT,ignoreStairback=false) {
  const v=platformDemo,box=[x-PLAYER_RADIUS,feetY,z-PLAYER_RADIUS,x+PLAYER_RADIUS,feetY+height,z+PLAYER_RADIUS];
  if(!roomWorld)for(const m of anomalies.mobs)if(m!==ignoreStairback&&m.key==='stairback'&&Math.abs(m.x-x)<2&&Math.abs(m.z-z)<2&&Math.abs(m.y-feetY)<3){
    if(stairWorldTreads(m).some(t=>stairCollides({x,y:feetY,z},t,PLAYER_RADIUS,height)))return true;
  }
  return (v?.assembled?vehicleCollides(v,box):platformCollision(v,x,feetY,z,height,PLAYER_RADIUS))||terrainPlayerCollides(x,feetY,z,height);
}
function terrainPlayerCollides(x, feetY, z,height=player.sneaking||player.gliding?SNEAK_HEIGHT:PLAYER_HEIGHT) {
  if(feetY>=WORLD_CEILING+1)return false;
  const minX = Math.floor(x - PLAYER_RADIUS);
  const maxX = Math.floor(x + PLAYER_RADIUS - .00001);
  const baseY=Math.floor(feetY+.00001);
  const minY=baseY-(feetY-baseY<.5?1:0);
  const maxY = Math.floor(feetY + height - .00001);
  const minZ = Math.floor(z - PLAYER_RADIUS);
  const maxZ = Math.floor(z + PLAYER_RADIUS - .00001);
  for (let bx = minX; bx <= maxX; bx += 1) {
    for (let by = minY; by <= maxY; by += 1) {
      for (let bz = minZ; bz <= maxZ; bz += 1) {
        const hit=getBlock(bx,by,bz);
        if(!solidBlock(hit)||by<baseY&&!highFence(hit.type))continue;
        if(!BLOCK_BY_ID.get(hit.type)?.partial)return true;
        const overlap=b=>feetY<by+b[4]-.00001&&feetY+height>by+b[1]+.00001&&
          x+PLAYER_RADIUS>bx+b[0]&&x-PLAYER_RADIUS<bx+b[3]&&z+PLAYER_RADIUS>bz+b[2]&&z-PLAYER_RADIUS<bz+b[5];
        if(isBuildingFixture(hit.type)?placedFixtureBoxes(bx,by,bz,hit.type,true).some(overlap):buildingShape(hit.type)?buildingHitboxes(hit.type).some(overlap):isChest(hit.type)?worldChestHitboxes(hit.type,chestJoinMask(bx,by,bz,hit.type,world.getMeshType)).some(overlap):
          overlap(placedFurnitureBounds(bx,by,bz,hit.type)))return true;
      }
    }
  }
  return false;
}

function platformBoxHitsTerrain(bounds){
  const [x,y,z,rx,ry,rz]=bounds,eps=.0001;
  if(y<1||ry>WORLD_CEILING)return true;
  for(let bx=Math.floor(x+eps);bx<=Math.floor(rx-eps);bx++)for(let bz=Math.floor(z+eps);bz<=Math.floor(rz-eps);bz++){
    if(!world.loaded(bx,bz))return true;
    for(let by=Math.floor(y+eps);by<=Math.floor(ry-eps);by++){
      const hit=getBlock(bx,by,bz);
      if(solidBlock(hit)||hit?.type==='water')return true;
    }
  }
  return false;
}
function platformTerrainBlocked(v,x,y,z){
  const wheel=v.kind==='wheels';
  const floor=y-(wheel?1.10:.86),top=y+1.90,eps=.0001;
  if(floor<1||top>WORLD_CEILING)return true;
  for(let bx=Math.floor(x-HALF_X+eps);bx<=Math.floor(x+HALF_X-eps);bx++)
    for(let bz=Math.floor(z-HALF_Z+eps);bz<=Math.floor(z+HALF_Z-eps);bz++){
      if(!world.loaded(bx,bz))return true;
      for(let by=Math.floor(floor+eps);by<=Math.floor(top-eps);by++){
        const hit=getBlock(bx,by,bz);
        if(solidBlock(hit)||hit?.type==='water')return true;
      }
    }
  for(const block of v.blocks.values())if(block.y+block.bounds[4]>1.90&&platformBoxHitsTerrain(platformBox(v,block,x,y,z)))return true;
  if(wheel)for(const dx of [-1.55,1.55])for(const dz of [-1.22,1.22]){
    const hit=getBlock(Math.floor(x+dx),Math.floor(floor-.01),Math.floor(z+dz));
    if(!solidBlock(hit)||BLOCK_BY_ID.get(hit.type)?.partial)return true;
  }
  return false;
}
function putPlatformRider(x,y,z){
  riderLaunch=null;resetPlayerImpulse(player);
  endDebugFlight();creativeFlying=false;flightTap.reset();clearRunAndMantle();playerStepRamp=null;
  Object.assign(player,{x,y,z,velocityX:0,velocityY:0,velocityZ:0,verticalTick:.05,grounded:true,
    moving:false,gliding:false,sneaking:false,sprinting:false,eyeHeight:EYE_HEIGHT,jumpOrigin:null});
  movementPose.reset();cpmLocomotion.reset();player.airPose='idle';
}
const platformHasCargo=v=>!!v&&(v.blocks.size>0||v.bag.countCarried()>0);
function rigCellArt(id,marine=false){
  const material=BLOCK_BY_ID.get(id),plant=material?.plant;
  const functional=!!hatchInfo(id)||isChest(id)||isBed(id)||isDoor(id)||isWindowItem(fixtureItem(id))||isRepairBench(id)||stationItem(id)==='furnace';
  const mass=!material||plant||material.fluid||isLightEmitter(id)?0:
    isRigPart(id)||!material.partial?1:functional ? .5 : 0;
  return {bounds:plant?[.18,0,.18,.82,plant,.82]:marine&&hatchInfo(id)?MARINE_HATCH_BOUNDS:worldFurnitureBounds(id)??[0,0,0,1,1,1],
    solid:!plant&&!material?.fluid&&!isReplaceableCover(id),emitterStrength:isLightEmitter(id)?emitterLevel(id)/15:0,
    mass,airDoor:isDoor(id),waterPane:isWindowItem(fixtureItem(id)),airtight:isFullGlass(id)||(hatchInfo(id)?!hatchInfo(id).open:isDoor(id)?!doorIsOpen(id):isWindowItem(fixtureItem(id))||(!plant&&!material?.fluid&&!material?.partial&&!material?.cutout)),
    visual:id==='torch'&&!cubeVisualIds.has(id)&&!customAssetModels.has(id)?RIG_PLACED_TORCH:isRigPart(id)&&!airVentOutlet(id)?rigPart(id):id,dir:stationInfo(id)?.dir??furnitureMesh(id)?.dir??0};
}
const rigRead=(x,y,z)=>world.getEdit(x,y,z)?.type??null;
function packRig(v){
  if(started&&!debugFlight&&v===platformDemo){
    const rider=!isDead()&&!creativeFlying&&!player.gliding&&(v.pilot||rigOnDeck(v,player));
    const data=rider?{feet:vehicleLocal(v,player.x,player.y,player.z),
      look:[player.yaw,player.pitch,player.facingYaw].map(n=>Math.atan2(Math.sin(n),Math.cos(n)))}:null;
    v.savedRider=validRigRider(data)?data:null;
  }
  return {rig:1,...(v.repair?.size?{repair:[...v.repair.values()]}:{}),origin:[v.x,v.y,v.z],yaw:v.yaw??0,pitch:v.pitch,roll:v.roll,core:v.core,hull:v.hull,
    ...(v.marine&&v.divePitch?{divePitch:v.divePitch}:{}),
    ...(v.savedRider?{rider:v.savedRider}:{}),...(validCorePoint(v.markerOrigin)?{markerOrigin:v.markerOrigin}:{}),
    cells:[...v.blocks.values()].map(b=>[b.x,b.y,b.z,b.id])};
}
function bindRig(v){
  v.repair=new Map();
  Object.defineProperties(v,{bag:{get:()=>survival},forge:{get:()=>furnaces}});
  try{v.helmDirect=gameStorage.getItem(worldKey()+':helm-mode')==='direct';}catch{}
  resetHelmTrim(v);return v;
}
function restoreRig(saved){
  const {origin,hull,cells,core,pitch,roll,yaw}=saved;
  if(!validRigSave(saved,id=>BLOCK_BY_ID.has(id)))return;
  const v=bindRig(createVehicle(origin,cells,hull,core,rigCellArt));
  v.pitch=Number.isFinite(pitch)?Math.max(-.5,Math.min(.5,pitch)):0;
  v.roll=Number.isFinite(roll)?Math.max(-.5,Math.min(.5,roll)):0;
  if(v.marine)v.divePitch=Math.max(-MAX_SUB_PITCH,Math.min(MAX_SUB_PITCH,saved.divePitch??0));
  v.yaw=yaw??0;v.markerOrigin=validCorePoint(saved.markerOrigin)?saved.markerOrigin:[Math.round(v.x),Math.round(v.y),Math.round(v.z)];v.savedRider=validRigRider(saved.rider)?saved.rider:null;
  for(const row of saved.repair??[])v.repair.set(platformKey(...row.slice(0,3)),row);
  v.running=false;platformDemo=v;
}
function rigMoveStorage(v,target,toWorld,quarter=0){
  const moves={chest:[],furnace:[]};
  for(const b of v.blocks.values()){
    const type=stationItem(b.id);if(!Object.hasOwn(moves,type))continue;
    const [x,z]=dockVehicleCell(b.x,b.z,quarter);
    const local=cargoKey(b.x,b.y,b.z),cell=platformKey(x+target[0],b.y+target[1],z+target[2]);
    moves[type].push(toWorld?[local,cell]:[cell,local]);
  }
  if(!survival.relocateChests(moves.chest))throw Error('Cannot safely move chest contents.');
  if(!furnaces.relocateStations(moves.furnace)){
    survival.relocateChests(moves.chest.map(([a,b])=>[b,a]));
    throw Error('Cannot safely move furnace contents.');
  }
}
function rigFailure(message,points=[]){
  const unique=new Map(points.map(p=>[platformKey(...p),p]));
  const cells=[...unique.values()].sort((a,b)=>Math.hypot(a[0]-player.x,a[1]-player.y,a[2]-player.z)-Math.hypot(b[0]-player.x,b[1]-player.y,b[2]-player.z)).slice(0,32)
    .map(([x,y,z])=>({x,y,z,type:getBlock(x,y,z)?.type}));
  rigIssue=cells.length?{cells,until:performance.now()+10000}:null;
  return Error(message+(cells.length?' Red: '+cells.length+' blocking '+(cells.length===1?'block.':'blocks.'):''));
}
function activateRig(origin,bringHere=false,actor=roomWorld?.member,request){
  rigIssue=null;
  if(debugFlight||roomWorld&&!roomWorld.isHost)throw Error('Only the host can assemble the vehicle.');
  if(roomWorld&&(!roomWorld.vehicleSupported()||bringHere))throw Error('Refresh all players before using a vehicle online.');
  if(platformDemo)throw Error('Dock the current vehicle first, or remove the old demo with /platform off.');
  const core=rigRead(...origin),hull=[];
  const data=request===undefined?readRigSelection(origin):unpackSelection(origin,request);
  if(!vehicleCore(core))throw Error('Place a Vehicle Core first.');
  if(!data)throw Error('Use the Vehicle Selector on this Core and select its blocks first.');
  const plan=selectionPlan(origin,data,validRoomCell);
  if(!plan)throw Error('Invalid selection or selection exceeds the vehicle size limit.');
  const cells=[],captured=new Set();
  const rows=plan.points?plan.points.map(p=>[...p,rigRead(...p)]):
    world.serialize().filter(r=>plan.has(...r));
  const coreKey=platformKey(...origin);
  for(const [x,y,z,id] of [[...origin,core],...rows]){
    const k=platformKey(x,y,z);
    if(captured.has(k)||!id||!rigWithinSave(origin,[x,y,z])||!validRoomCell(x,y,z)||
      BLOCK_BY_ID.get(id)?.fluid||isReplaceableCover(id)||id==='bedrock'||isVehicleHome(id))continue;
    if(vehicleCore(id)&&k!==coreKey)throw rigFailure('A selection cannot include a second Core.',[[x,y,z]]);
    if(bringHere)world.ensure(chunkCoord(x),chunkCoord(z));
    if(!world.loaded(x,z))throw rigFailure('Load the selected blocks before assembling.',[[x,y,z]]);
    captured.add(k);cells.push([x-origin[0],y-origin[1],z-origin[2],id]);
    if(cells.length>MAX_VEHICLE_BLOCKS)throw rigFailure('Build is over the '+MAX_VEHICLE_BLOCKS+' moving-block limit.',[[x,y,z]]);
  }
  for(const [x,y,z,id] of cells){
    const p=[x+origin[0],y+origin[1],z+origin[2]];
    const partner=(isBed(id)?bedPair(...p,id,rigRead):isRepairBench(id)?repairBenchPair(...p,id,rigRead):isDoor(id)?doorLink(...p,id,rigRead):null)?.partner;
    const linked=isChest(id)?chestMembers(...p,rigRead):partner?[partner]:[];
    const outside=linked.filter(q=>!captured.has(platformKey(...q)));
    if(outside.length)throw rigFailure('Move joined furniture fully into the selection first.',outside);
  }
  if(roomWorld&&!roomWorld.vehicleSupported(cells.length))throw Error('Refresh all players before assembling a vehicle over 2,048 blocks.');
  const v=bindRig(createVehicle(origin,cells,hull.map(p=>p.map((n,i)=>n-origin[i])),core,rigCellArt));
  if(!v.helms.length)throw Error('Place a Vehicle Helm within the build zone.');
  if(v.rotors.length&&v.propellers.length)throw rigFailure('Use either flying Rotors or Water Propellers, not both.',[...v.rotors,...v.propellers].map(b=>[b.x+origin[0],b.y+origin[1],b.z+origin[2]]));
  if(!v.rotors.length&&!v.marine&&!supportSpan(v.wheels))throw Error('Fit a Rotor, Water Propeller or at least 3 non-collinear Wheels.');
  v.markerOrigin=origin.slice();
  const rideLift=bringHere?0:roadRideLift(v);
  const aboard=rideLift&&player.grounded&&captured.has(platformKey(Math.floor(player.x),Math.floor(player.y-.055),Math.floor(player.z)));
  if(rideLift){
    const blocks={skipCells:captured};
    v.y+=rideLift;
    if(rigTerrainBlocked(v,null,blocks))throw rigFailure('Not enough space for the raised chassis and tires.',blocks.block?[[blocks.block.x,blocks.block.y,blocks.block.z]]:[]);
    if(aboard&&terrainPlayerCollides(player.x,player.y+rideLift,player.z,player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT))
      throw Error('Not enough headroom above the rider. Step off the vehicle before assembling.');
    v.wheelFloor=v.y;
  }
  if(bringHere){
    const target=Array.isArray(bringHere)?bringHere:[...nearCoreDestination(v.turnRadius+3),player.y+5];
    const plan=prepareVehicleWarp(v,...target,[],false,[player],true);
    if(!plan)throw Error('No room for the whole vehicle here.');
    moveEmptyRig(v,plan);
  }
  const released=cells.map(([x,y,z])=>[x+origin[0],y+origin[1],z+origin[2]]);
  if(roomWorld&&(released.some(p=>!roomCoreAccess.can(actor,...p))||roomEditKeys.size+released.filter(p=>!roomEditKeys.has(p.join(','))).length>ROOM_EDIT_LIMIT-12))throw Error('Protected blocks or too many world edits for online assembly.');
  const flood=new Set();
  if(v.marine){
    // Leave ambient water behind where the submerged blocks used to occupy it.
    const current=new Set(released.map(p=>platformKey(...p)));
    const wetNeighbors=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0]];
    let changed=true;
    while(changed){changed=false;
      for(const [x,y,z] of released){const k=platformKey(x,y,z);if(flood.has(k))continue;
        if(wetNeighbors.some(([a,b,c])=>{const p=[x+a,y+b,z+c],id=platformKey(...p);return flood.has(id)||(!current.has(id)&&getBlock(...p)?.type==='water');})){
          flood.add(k);changed=true;
        }
      }
    }
  }
  rigMoveStorage(v,origin,false);
  const edits=writeRigWorld(released.map(p=>[...p,flood.has(platformKey(...p))?'water':null]));
  platformDemo=v;
  if(aboard)player.y+=rideLift;
  if(!roomWorld&&!saveWorld(false)){
    if(aboard)player.y-=rideLift;
    platformDemo=null;
    writeRigWorld(cells.map(([x,y,z,id])=>[x+origin[0],y+origin[1],z+origin[2],id]));
    rigMoveStorage(v,origin,true);
    throw Error('Browser storage is full. The vehicle was left docked.');
  }
  if(roomWorld){v.roomRevision=++roomRigVersion;v.roomLayout={...packRig(v),rider:undefined,rev:v.roomRevision};publishRigWorld(edits);}
  if(rigGuide?.origin?.join(',')===origin.join(','))rigGuide={vehicle:v};else rigGuide=null;
  return 'Vehicle assembled. Use Helm to drive. Sneak + Use Core to dock.';
}
function dockBlockType(id,q){
  if(!q)return id;
  const outlet=airVentOutlet(id);
  if(outlet){const [x,z]=dockVehicleCell(outlet[0],outlet[2],q);return orientedAirVent(x,outlet[1],z);}
  if(hatchInfo(id))return HATCH;
  if(isRigPart(id))return orientRigPart(id,rigFacing(id)+q);
  const station=stationInfo(id),door=doorPart(id),bed=bedPart(id);
  const dir=n=>(n+q)%4;
  if(door)return door.item+'_'+door.half+'_'+dir(door.dir)+'_'+Number(door.open);
  if(bed)return 'camp_bunk_'+(bed.head?'head':'foot')+'_'+dir(bed.dir);
  if(station&&id!=='chest')return id.replace(/_dir_[0-3]/,'_dir_'+dir(station.dir));
  const item=fixtureItem(id);
  if(id!==item&&isWindowItem(item))return windowFacing((Number(id.at(-1))+q)*Math.PI/2,item);
  return id;
}
function dockRiderSpot(cells,p,ideal,height=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT){
  const boxes=cells.filter(q=>q.solid).map(q=>q.bounds.map((n,i)=>n+p[i%3]+[q.x,q.y,q.z][i%3]));
  const foot=(x,y,z)=>[x-PLAYER_RADIUS,y,z-PLAYER_RADIUS,x+PLAYER_RADIUS,y+height,z+PLAYER_RADIUS];
  const free=(x,y,z)=>!terrainPlayerCollides(x,y,z,height)&&!boxes.some(a=>boxOverlap(a,foot(x,y,z)));
  const spots=[];
  for(const b of boxes){
    const cx=(b[0]+b[3])*.5,cz=(b[2]+b[5])*.5,y=b[4]+.003;
    for(const [x,z] of [[ideal[0],ideal[2]],[cx,cz]]){
      if(x<b[0]-.02||x>b[3]+.02||z<b[2]-.02||z>b[5]+.02)continue;
      const score=Math.hypot(x-ideal[0],(y-ideal[1])*.82,z-ideal[2]);
      if(score<3.3)spots.push({x,y,z,score});
    }
  }
  spots.sort((a,b)=>a.score-b.score);
  for(const q of spots)if(free(q.x,q.y,q.z))return [q.x,q.y,q.z];
  return null;
}
function dockRig(actor=roomWorld?.member,aligned=false){
  rigIssue=null;
  const v=platformDemo;
  if(!v?.assembled)throw Error('No assembled vehicle.');
  if(roomWorld&&!roomWorld.isHost)throw Error('The host settles the vehicle into the world.');
  if(pendingVehicleJump?.rig===v)throw Error('Cancel the vehicle jump before docking.');
  if(v.dockAlign&&!aligned)return 'Vehicle is aligning to the grid.';
  const quarter=cardinalQuarter(v.yaw);
  const cells=[...v.blocks.values()].map(b=>{
    const [x,z]=dockVehicleCell(b.x,b.z,quarter),id=dockBlockType(b.id,quarter);
    return {...b,x,z,id,...rigCellArt(id)};
  });
  const center=[Math.round(v.x),Math.round(v.y-roadRideLift(v)),Math.round(v.z)];
  // Keep a vertical safety margin for the entire hull when settling into the grid.
  const dockCeiling=WORLD_CEILING-100;
  const highestCell=cells.reduce((highest,cell)=>Math.max(highest,center[1]+cell.y),-Infinity);
  if(highestCell>dockCeiling)
    throw rigFailure('Lower the vehicle until its highest block is at Y='+dockCeiling+' or below before docking.');
  const riding=rigOnDeck(v,player),feet=vehicleLocal(v,player.x,player.y,player.z);
  const passengers=roomWorld?[...roomWorld.avatars.entries()].filter(([,p])=>performance.now()-p.at<1100)
    .map(([id,p])=>({id,p,deck:id===v.netPilot?.id||vehicleDeckHeight(v,p.x,p.y,p.z,.31)!==null,feet:vehicleLocal(v,p.x,p.y,p.z)})):[];
  let target,riderSpot,landings,bestBlockers=null,needsRiderSpace=false;const replaced=new Map();
  for(const dy of [0,1,-1]){
    const p=[center[0],center[1]+dy,center[2]],blockers=[];
    let unavailable=false;replaced.clear();
    for(const q of cells){
      const x=q.x+p[0],y=q.y+p[1],z=q.z+p[2];
      if(y>dockCeiling||!inBuildRange(y)||!world.loaded(x,z)||roomWorld&&!roomCoreAccess.can(actor,x,y,z)){unavailable=true;continue;}
      const old=getBlock(x,y,z),replaceable=old&&(v.marine&&old.type==="water"||isReplaceableCover(old.type));
      if(replaceable)replaced.set(platformKey(x,y,z),old.type);
      if(old&&!replaceable)blockers.push([x,y,z]);
      else if(q.solid){
        if(!riding&&blockIntersectsPlayer(x,y,z,q.id))unavailable=true;
        const box=q.bounds.map((n,i)=>n+[x,y,z][i%3]);
        if(passengers.some(({p,deck})=>!deck&&boxOverlap(box,[p.x-PLAYER_RADIUS,p.y+.015,p.z-PLAYER_RADIUS,p.x+PLAYER_RADIUS,p.y+PLAYER_HEIGHT,p.z+PLAYER_RADIUS])))unavailable=true;
      }
    }
    if(!unavailable&&!blockers.length){
      const pose={x:p[0],y:p[1],z:p[2],pitch:0,roll:0,yaw:quarter*Math.PI/2};
      const ideal=vehicleOrigin(pose,...feet);
      riderSpot=riding?dockRiderSpot(cells,p,ideal):null;
      landings=new Map();
      for(const row of passengers)if(row.deck){
        landings.set(row.id,dockRiderSpot(cells,p,vehicleOrigin(pose,...row.feet),row.p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT));
      }
      if((!riding||riderSpot)&&[...landings.values()].every(Boolean)){target=p;break;}
      needsRiderSpace=true;
    }else if(!unavailable&&(!bestBlockers||blockers.length<bestBlockers.length))bestBlockers=blockers;
  }
  if(!target){
    if(needsRiderSpace)throw rigFailure('No safe space for the rider. Step off the deck before docking.');
    if(bestBlockers?.length)throw rigFailure('Docking grid is blocked. Clear the highlighted blocks or move the vehicle.',bestBlockers);
    throw rigFailure('Docking needs loaded terrain and space within the world height. Move the vehicle or step aside.');
  }
  const endYaw=cardinalYaw(v.yaw);
  if(!aligned&&(Math.abs(headingDelta(v.yaw??0,endYaw))>.0001||
      Math.abs(v.pitch??0)+Math.abs(v.roll??0)+Math.abs(v.divePitch??0)>.0001)){
    v.dockAlign={actor,yaw:v.yaw??0,turn:headingDelta(v.yaw??0,endYaw),endYaw,
      pitch:v.pitch??0,roll:v.roll??0,divePitch:v.divePitch??0,y:v.y,t:0};
    brakeVehicle(v);resetHelmTrim(v);v.groundVy=0;
    return 'Aligning vehicle to the block grid…';
  }
  let recoveryBefore=null;
  if(v.repair?.size){
    if(roomWorld&&actor!==roomWorld.member)throw Error('Repair at Vehicle Home or ask the host to confirm docking this damaged hull.');
    const lost=[...v.repair.values()].filter(row=>row[3]!==null);
    if(lost.length){
      const pad=getVehicleHome();
      if(!pad)throw Error('Set a Vehicle Home Pad first to recover the missing blueprint blocks.');
      world.ensure(chunkCoord(pad[0]),chunkCoord(pad[2]));
      if(!isVehicleHome(rigRead(...pad)))throw Error('The linked Vehicle Home Pad is missing.');
      if(!confirm('Dock this damaged design? '+lost.length+' original blocks will be sent to Vehicle Home. Your temporary repairs will stay on the vehicle. Cancel keeps the blueprint.'))return 'Dock cancelled. The blueprint was kept.';
      recoveryBefore=readVehicleRecovery();
      const merged=mergeRecovery(recoveryBefore,lost.filter(row=>recoverablePart(row[3])).map(row=>repairRefund(row[3])).filter(s=>isKnownItem(s.id)));
      if(!merged)throw Error('Vehicle Home recovery is full. Withdraw some blocks first.');
      writeVehicleRecovery(merged);
    }
  }
  try{rigMoveStorage(v,target,true,quarter);}
  catch(e){if(recoveryBefore)try{writeVehicleRecovery(recoveryBefore);}catch{}throw e;}
  const destination=cells.map(q=>[q.x+target[0],q.y+target[1],q.z+target[2],q.id]);
  if(roomWorld&&roomEditKeys.size+destination.filter(r=>!roomEditKeys.has(r.slice(0,3).join(','))).length>ROOM_EDIT_LIMIT-12){rigMoveStorage(v,target,false,quarter);if(recoveryBefore)writeVehicleRecovery(recoveryBefore);throw Error('Online world edit limit reached.');}
  const edits=writeRigWorld(destination);
  platformDemo=null;
  if(!saveWorld(false)){
    writeRigWorld(destination.map(([x,y,z])=>[x,y,z,replaced.get(platformKey(x,y,z))??null]));
    platformDemo=v;rigMoveStorage(v,target,false,quarter);
    if(recoveryBefore)try{writeVehicleRecovery(recoveryBefore);}catch{}
    throw Error('Could not save docking. The vehicle remains assembled.');
  }
  helmCamera=null;pressed.clear();flightTap.reset();
  if(rigExit)rigExit.hidden=true;
  if(riderSpot){
    [player.x,player.y,player.z]=riderSpot;playerStepRamp=null;player.velocityY=0;player.grounded=true;
  }
  if(roomWorld){roomRigLanding={rev:v.roomRevision,landings};roomWorld.relocateVehicleRiders(landings);roomCoreAccess.move(v.markerOrigin,target);publishRigWorld(edits);}
  else if(validCorePoint(v.markerOrigin)){
    const owners=readCoreOwners();
    if(owners.some(r=>r?.[0]===v.markerOrigin[0]&&r[1]===v.markerOrigin[1]&&r[2]===v.markerOrigin[2]))
      saveCoreOwners(owners.map(r=>r?.[0]===v.markerOrigin[0]&&r[1]===v.markerOrigin[1]&&r[2]===v.markerOrigin[2]?[...target,...r.slice(3)]:r));
  }
  const guideWasVisible=rigGuide?.vehicle===v;
  forgetRigSelection(v.markerOrigin);
  rememberRigSelection(target,['pick',destination.map(r=>r.slice(0,3))]);
  if(guideWasVisible)rigGuide={origin:target};
  transferCoreMark(v.markerOrigin,target);
  if(rigGuide?.vehicle===v)rigGuide={origin:target.slice()};
  return 'Docked as world blocks. The Core can now be moved or upgraded.';
}
function platformCommand(action){
  if(action==='dock'||platformDemo?.assembled&&action==='off')return dockRig();
  if(platformDemo?.assembled){
    if(action==='stop'){leaveRigHelm(false);platformDemo.running=false;brakeVehicle(platformDemo);resetHelmTrim(platformDemo);return 'Vehicle stopped.';}
    if(action==='go'){platformDemo.running=true;return 'Use the Helm to drive.';}
    if(action==='board'&&mode==='creative'){
      const v=platformDemo;
      for(const [a,b,c] of [[0,0,0],...v.hull]){
        const [x,y,z]=vehicleOrigin(v,a+.5,b+1.002,c+.5);
        if(playerCollides(x,y,z,PLAYER_HEIGHT))continue;
        putPlatformRider(x,y,z);return 'Boarded the assembled vehicle.';
      }
      throw Error('No clear place to stand on this vehicle.');
    }
    throw Error('Dock the assembled vehicle before using a demo.');
  }
  if(action==='kit'&&mode==='creative'&&!roomWorld){
    hotbarBlocks.splice(0,9,RIG_BASE,'rig_core','rig_core_mk2','rig_core_mk3',RIG_HELM,RIG_WHEEL,RIG_ROTOR,RIG_PROPELLER,RIG_AIR);
    makeHotbar();updateInventoryItems();
    return 'Vehicle kit in slots 1–9. Assemble with a Helm and Rotors, Water Propellers, or 3+ Wheels. Sneak + use the Core.';
  }
  if(mode!=='creative'||roomWorld)throw Error('The moving platform demo is only available in offline Creative.');
  const v=platformDemo;
  if(action==='off'){
    if(platformHasCargo(v)&&!confirm('Remove this test vehicle and its temporary cargo and builds?'))return 'Kept the test platform.';
    platformDemo=null;
    if(v&&!terrainPlayerCollides(v.returnX,v.returnY,v.returnZ,PLAYER_HEIGHT)){
      putPlatformRider(v.returnX,v.returnY,v.returnZ);
      player.grounded=terrainPlayerCollides(player.x,player.y-.06,player.z,.06);
    }
    return v?'Test platform removed.':'No test platform.';
  }
  if(action==='stop'||action==='go'||action==='board'){
    if(!v)throw Error('Spawn a test platform first: /platform air or /platform wheels');
    if(action==='board'){
      for(const dx of [0,-1,1,-2,2])for(const dz of [0,-1,1]){
        if(playerCollides(v.x+dx,v.y+.001,v.z+dz,PLAYER_HEIGHT))continue;
        putPlatformRider(v.x+dx,v.y+.001,v.z+dz);return 'Boarded the test platform.';
      }
      throw Error('The deck is obstructed.');
    }
    v.running=action==='go';return v.running?'Platform moving.':'Platform parked.';
  }
  if(debugFlight)throw Error('Turn off debug fly before spawning a platform.');
  if(platformHasCargo(v))throw Error('Remove the current vehicle with /platform off before replacing it.');
  const ox=Math.floor(player.x)+.5,oz=Math.floor(player.z)+.5;
  let best=null,bestScore=-Infinity;
  const offsets=[0,3,-3,6,-6,9,-9,12,-12];
  for(const dx of offsets)for(const dz of offsets){
    const x=ox+dx,z=oz+dz;
    if(!world.loaded(Math.floor(x),Math.floor(z)))continue;
    if(action==='wheels'&&Math.abs(player.y-world.getTop(Math.floor(x),Math.floor(z)))>27)continue;
    const top=world.getTop(Math.floor(x),Math.floor(z));
    for(const raise of action==='air'?[4,8,13]:[0]){
      const y=action==='air'?Math.max(player.y+2,top+1)+raise:top+2.10;
      const candidate=makePlatform(action,x,y,z);
      if(platformTerrainBlocked(candidate,x,y,z))continue;
      for(const dir of [1,-1]){
        let length=0;
        for(let d=.5;d<=9;d+=.5){
          if(platformTerrainBlocked(candidate,x+d*dir,y,z))break;
          length=d;
        }
        const score=length*3-Math.hypot(dx,dz)-raise*.16;
        if(length>=2&&score>bestScore){best={...candidate,direction:dir};bestScore=score;}
      }
    }
  }
  if(!best)throw Error(action==='wheels'?'No clear, level path nearby. Try an open flat area.':'No clear airspace nearby. Try an open area.');
  Object.assign(best,{returnX:v?.returnX??player.x,returnY:v?.returnY??player.y,returnZ:v?.returnZ??player.z});
  const memory=new Map(),storage={getItem:k=>memory.get(k)??null,setItem:(k,value)=>memory.set(k,value),removeItem:k=>memory.delete(k)};
  best.bag=createSurvivalInventory({onChestMove:e=>localChestMove(e,best),storage,describeItem,drawIcon:drawItemIcon,iconSource:itemIconSource,blockIcon:isBlockThumbnail});best.forge=makeFurnaces(storage);
  platformDemo=best;
  putPlatformRider(best.x,best.y+.001,best.z);
  return (action==='air'?'Air platform':'Wheeled platform')+' ready. Walk on deck; jump or walk off normally. /platform board | stop | go | off';
}

function endDebugFlight(landHere=false){
  if(!debugFlight)return;
  const origin=debugFlight;debugFlight=null;
  if(landHere&&mode==='creative'){
    // Keep the flight position unless the avatar would be embedded in blocks.
    while(player.y<=WORLD_CEILING+1&&playerCollides(player.x,player.y,player.z,PLAYER_HEIGHT))
      player.y=Math.floor(player.y)+1.001;
    player.velocityX=player.velocityY=player.velocityZ=0;
    player.grounded=playerCollides(player.x,player.y-.06,player.z,.06);
    player.sprinting=player.sneaking=player.gliding=player.moving=false;
    player.jumpOrigin=null;player.airPose='idle';player.verticalTick=.05;
    player.eyeHeight=EYE_HEIGHT;movementPose.reset();cpmLocomotion.reset();vitals.resetFall();
  }else Object.assign(player,origin);
  playerStepRamp=null;pressed.clear();stopMining();
  updateChunkWindow();updateTarget();
}
function toggleDebugFlight(){
  if(!started||!playing||isDead())return;
  if(debugFlight){endDebugFlight(true);showToast(mode==='creative'?'Flight ended here':'Debug fly off: returned to starting point');return;}
  savePosition();creativeFlying=false;flightTap.reset();resetShadeExposure();
  debugFlight={...player};playerStepRamp=null;clearRunAndMantle();
  pressed.clear();stopMining();currentTarget=currentMob=currentWild=null;
  player.grounded=player.sprinting=player.sneaking=player.gliding=false;
  player.velocityX=player.velocityY=player.velocityZ=0;player.eyeHeight=EYE_HEIGHT;
  updateTarget();
  showToast('Debug fly: WASD / '+gameOptions.keyName('Space')+' up / '+sneakKeyName()+' down / '+gameOptions.keyName('ShiftLeft')+' boost');
}
function moveDebugCamera(dt){
  const f=Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0);
  const s=Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0);
  const u=Number(pressed.has('Space')||touch?.jumpHeld)-Number(pressed.has('KeyC')||touch?.sneaking);
  const speed=(pressed.has('ShiftLeft')?32:11)*dt/Math.max(1,Math.hypot(f,s,u));
  const v=Math.sin(player.yaw),w=Math.cos(player.yaw);
  player.x=Math.max(-999990,Math.min(999990,player.x+(v*f+w*s)*speed));
  player.z=Math.max(-999990,Math.min(999990,player.z+(-w*f+v*s)*speed));
  player.y=Math.max(1.05,player.y+u*speed);
}
const rigExit=document.querySelector('#rig-exit'),rigControlHint=document.querySelector('#rig-control-hint');
const roadSpeedHud=document.querySelector('#rig-road-speed');
const helmReadout=document.querySelector('#helm-readout'),helmHologram=document.querySelector('#helm-hologram');
const helmPowered=v=>!!(v?.rotors?.length||v?.marine);
const helmLatches=v=>helmPowered(v)&&!v.helmDirect;
function resetHelmTrim(v){v.helmTrim={power:0,turn:0,powerHeld:0,turnHeld:0,powerDelay:0,turnDelay:0};}
function bumpHelm(v,axis,dir){
  const h=v.helmTrim;
  h[axis]=Math.max(-20,Math.min(20,h[axis]+dir));
  h[axis+'Held']=dir;h[axis+'Delay']=.31;
}
function stepHelmTrim(v,axis,input,dt){
  const h=v.helmTrim,dir=Math.abs(input)>.32?Math.sign(input):0;
  const hold=axis+'Held',delay=axis+'Delay';
  if(!dir)h[hold]=0;
  else if(h[hold]!==dir)bumpHelm(v,axis,dir);
  else if((h[delay]-=dt)<=0){bumpHelm(v,axis,dir);h[delay]=.14;}
  return h[axis]/20;
}
function helmStatus(v){
  const {power,turn}=v.helmTrim,steering=v.marine?'Pitch '+Math.round((v.divePitch??0)*180/Math.PI)+String.fromCharCode(176):'Turn '+(turn===0?'0%':(turn<0?'L ':'R ')+Math.abs(turn)*5+'%');
  const flood=(v.leaks??[]).reduce((n,r)=>Math.max(n,r.fill),0);
  return 'Thrust '+power*5+'% | '+steering+' | '+(v.speed??0).toFixed(1)+' blocks/s'+(v.leaks?.length?' | Flood '+Math.round(flood*100)+'%':'');
}
function drawHelmHologram(view,projection,eye,ox,oz,width,height){
  const v=platformDemo;
  let visible=false;
  if(started&&playing&&hudVisible&&!liveWorldMenu()&&!debugFlight&&helmLatches(v)){
    let cell=v.pilot?v.blocks.get(platformKey(...v.pilot)):null;
    if(!cell){
      let best=14**2;
      for(const b of v.helms){
        const [x,y,z]=vehicleOrigin(v,b.x+.5,b.y+.5,b.z+.5);
        const dist=(eye[0]-x)**2+(eye[1]-y)**2+(eye[2]-z)**2;
        if(dist<best){best=dist;cell=b;}
      }
    }
    if(cell){
      const bounds=cell.bounds??FULL_CAMERA_BOX,top=cell.y+bounds[4];
      const sample=local=>{
        const anchor=vehicleOrigin(v,...local),[x,y,z]=anchor;
        const dx=x-eye[0],dy=y-eye[1],dz=z-eye[2],dist=Math.hypot(dx,dy,dz);
        if(dist>=14||dist<=.32)return null;
        const screen=projectDrop(x-ox,y,z-oz,view,projection,width,height);
        if(!screen||roomNameOccluded(eye,anchor))return null;
        const reach=dist-.025;
        if(vehicleCameraClearance(v,eye,[dx/dist,dy/dist,dz/dist],reach,0)<reach)return null;
        return {screen,dist};
      };
      const cx=cell.x+(bounds[0]+bounds[3])*.5,cz=cell.z+(bounds[2]+bounds[5])*.5;
      let label=sample([cx,top+.17,cz]);
      if(!label){
        // A tall windshield or low cabin ceiling can occupy the normal
        // overhead location. Anchor to the driver-facing edge instead.
        const [ex,,ez]=vehicleLocal(v,...eye);
        const edgeX=cell.x+(ex>=cx?bounds[3]+.075:bounds[0]-.075);
        const edgeZ=cell.z+(ez>=cz?bounds[5]+.075:bounds[2]-.075);
        const faces=[[edgeX,cz,Math.abs(ex-cx)],[cx,edgeZ,Math.abs(ez-cz)]].sort((a,b)=>b[2]-a[2]);
        for(const lift of [.055,-.17]){
          for(const [x,z] of faces)if((label=sample([x,top+lift,z])))break;
          if(label)break;
        }
      }
      if(label){
        const {screen,dist}=label,scale=Math.max(.76,Math.min(1.10,1.20-dist*.048));
        helmHologram.style.transform='translate3d('+screen[0].toFixed(2)+'px,'+screen[1].toFixed(2)+'px,0) translate(-50%,-100%) scale('+scale.toFixed(3)+')';
        const status=helmStatus(v);if(helmReadout.textContent!==status)helmReadout.textContent=status;
        visible=true;
      }
    }
  }
  if(helmHologram.hidden===visible)helmHologram.hidden=!visible;
}
function helmModeToggle(v){
  v.helmDirect=!v.helmDirect;resetHelmTrim(v);brakeVehicle(v);
  for(const code of ['KeyW','KeyS','KeyA','KeyD','AirKeyQ','AirKeyE'])pressed.delete(code);

  try{gameStorage.setItem(worldKey()+':helm-mode',v.helmDirect?'direct':'latched');}catch{}
  showToast(v.helmDirect?'Helm: Direct controls':'Helm: Latched controls');updateTarget();
}
function leaveRigHelm(notify=true){
  const v=platformDemo;
  if(!v?.pilot)return false;
  if(roomWorld&&!roomWorld.isHost&&v.roomRevision)roomWorld.vehicleAction(['exit',...v.pilot]);
  v.pilot=null;v.blockedReason=null;helmCamera=null;
  // Clear held input timers, but keep the last trim and physical velocity.
  if(v.helmTrim){v.helmTrim.powerHeld=v.helmTrim.turnHeld=0;v.helmTrim.powerDelay=v.helmTrim.turnDelay=0;}
  pressed.clear();flightTap.reset();
  if(rigExit)rigExit.hidden=true;
  if(notify)showToast('Left the Helm.');
  return true;
}
function mountRigHelm(v,helm){
  if(!creativeFlying&&!player.gliding&&rigOnDeck(v,player)){
    putPlatformRider(player.x,player.y,player.z);
  }else{
    // Enter the helm from the reach of the Use action, even from Creative flight.
    const candidates=[helm,...[[0,0,0],...v.hull].map(([x,y,z])=>v.blocks.get(platformKey(x,y,z))).filter(Boolean)];
    const spot=candidates.map(b=>{
      const p=vehicleOrigin(v,b.x+.5,b.y+b.bounds[4]+.002,b.z+.5);
      p[1]=vehicleDeckHeight(v,...p,.29)??p[1];return p;
    })
      .filter(([x,y,z])=>Math.hypot(x-player.x,y-player.y,z-player.z)<7.5&&!playerCollides(x,y,z,PLAYER_HEIGHT))
      .sort((a,b)=>Math.hypot(a[0]-player.x,a[1]-player.y,a[2]-player.z)-Math.hypot(b[0]-player.x,b[1]-player.y,b[2]-player.z))[0];
    if(!spot){showToast('No space to stand by this Helm. Clear the deck and try again.');return;}
    putPlatformRider(...spot);
  }
  cancelThrow();pressed.clear();v.pilot=[helm.x,helm.y,helm.z];v.running=true;v.blockedReason=null;
  if(rigExit)rigExit.hidden=false;
  showToast(v.marine?'Submarine: Look to steer / W/S thrust / A/D or Q/E strafe / X exit':helmLatches(v)?'Helm: W/S thrust +/-5% / A/D turn / R neutral / X exit':helmPowered(v)?'Pilot: W/S thrust / A/D turn / Q/E strafe / Jump-Sneak / X exit':'Driver: W/S drive / A/D steer front wheels / Alt + Scroll camera / X or Esc to exit');
}
rigExit?.addEventListener('click',()=>leaveRigHelm());
function rigOnDeck(v,p){
  if(!v?.assembled)return onPlatform(v,p);
  return p.grounded&&vehicleCollides(v,[p.x-PLAYER_RADIUS,p.y-.08,p.z-PLAYER_RADIUS,p.x+PLAYER_RADIUS,p.y+.003,p.z+PLAYER_RADIUS]);
}
const rigRiderBox=(x,y,z,height)=>[x-PLAYER_RADIUS,y,z-PLAYER_RADIUS,x+PLAYER_RADIUS,y+height,z+PLAYER_RADIUS];
function rigSafeFooting(v,x,y,z,height,limit=.42){
  const floor=vehicleDeckHeight(v,x,y,z,limit);
  if(floor===null)return null;
  const free=h=>!terrainPlayerCollides(x,h,z,height)&&!vehicleCollides(v,rigRiderBox(x,h,z,height));
  if(free(floor))return floor;
  // At an outside edge the tilted side can extend over its top projection.
  // Allow a tiny additional lift, never step up an entire cargo block here.
  for(const n of [.008,.02,.04])if(floor+n-y<=limit&&free(floor+n))return floor+n;
  return null;
}
function recoverRigRider(v,height){
  const {x,y,z}=player,original=[x,y,z];
  if(!vehicleCollides(v,rigRiderBox(...original,height)))return;
  // Only repair a shallow overlap with a real surface near the feet.
  if(vehicleDeckHeight(v,...original,.42)===null)return;
  const offsets=[[0,0]];
  for(const d of [.08,.16,.24])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]])offsets.push([dx*d,dz*d]);
  for(const [dx,dz] of offsets){
    const floor=rigSafeFooting(v,x+dx,y,z+dz,height);
    if(floor===null)continue;
    if((dx||dz)&&terrainPlayerCollides(x+dx*.5,Math.max(y,floor),z+dz*.5,height))continue;
    Object.assign(player,{x:x+dx,y:floor,z:z+dz,grounded:true,velocityY:0,jumpOrigin:null});
    playerStepRamp=null;
    return;
  }
}
const rigTreeBlock=id=>!!id&&(!!saplingForLog(id)||!!saplingForLeaf(id)||/_(?:log|leaves|needles|wood)$/.test(id));
function rigTerrainBlocked(v,blocks=null,contact=null){
  // Only the full hull may use its cached envelope; placement supplies different candidate bounds.
  const index=blocks===null?v.collisionIndex:null,pad=contact?.sidePad??0;
  if(index?.envelope&&world.knownEmptyAbove(vehicleBox(v,index.envelope),pad,true))return false;
  if(index?.terrain.length>1){
    const near=index.terrain.filter(g=>!world.knownEmptyAbove(vehicleBox(v,g),pad,true));
    if(!near.length)return false;
    if(near.length<index.terrain.length){
      blocks=near.flatMap(g=>g.cells);
      if(near.length>1)blocks.sort((a,b)=>index.order.get(a)-index.order.get(b));
    }
  }
  blocks??=v.blocks.values();
  let found=false,best=-Infinity;
  for(const b of blocks){
    if(!b.solid&&!contact?.allParts)continue;
    const B=vehicleBox(v,b);
    if(B[1]<1||B[4]>WORLD_CEILING+1){if(contact?.hardOnly||contact?.treeScan)continue;return true;}
    for(let x=Math.floor(B[0]+.001-pad);x<=Math.floor(B[3]-.001+pad);x++)for(let z=Math.floor(B[2]+.001-pad);z<=Math.floor(B[5]-.001+pad);z++){
      if(!world.loaded(x,z)){if(contact?.hardOnly||contact?.treeScan)continue;return true;}
      for(let y=Math.floor(B[1]+.002);y<=Math.floor(B[4]-.002);y++){
        if(contact?.skipCells?.has(platformKey(x,y,z)))continue;
        const hit=getBlock(x,y,z),water=hit?.type==='water'&&!v.marine&&helmPowered(v);
        if(contact?.allParts&&hit?.type==='lava'&&vehicleCellOverlaps(v,b,[x,y,z,x+1,y+1,z+1],B))return true;
        if(!water&&(!solidBlock(hit)||isReplaceableCover(hit.type)))continue;
        const bounds=!water&&BLOCK_BY_ID.get(hit.type)?.partial?placedFurnitureBounds(x,y,z,hit.type):null;
        const terrain=bounds?bounds.map((n,i)=>n+[x,y,z][i%3]):[x,y,z,x+1,y+1,z+1];
        const tree=rigTreeBlock(hit?.type);
        if(contact?.treeScan){
          if(!tree)continue;
          const touch={sideOnly:true};
          if(vehicleCellOverlaps(v,b,terrain,B,touch)&&touch.normal&&touch.depth>(contact.depth??0)){
            contact.depth=touch.depth;contact.normal=touch.normal;
          }
          continue;
        }
        if(contact?.skipTrees&&tree)continue;
        if(contact?.hardOnly){
          if(water||!tree&&!solidBlock(getBlock(x,y+1,z)))continue;
          const wall={};
          const side=pad?[terrain[0]-pad,terrain[1],terrain[2]-pad,terrain[3]+pad,terrain[4],terrain[5]+pad]:terrain;
          if(vehicleCellOverlaps(v,b,side,B,wall)&&Math.abs(wall.normal?.[1]??1)<.65){
            contact.normal=wall.normal;if(!pad)contact.block={x,y,z,id:hit.type};return true;
          }
        }else{
          const touch=contact?.motion&&!water?{sideOnly:true}:water?null:contact;
          if(!vehicleCellOverlaps(v,b,terrain,B,touch))continue;
          if(!contact?.motion||water){
            if(contact&&!water){contact.block={x,y,z,id:hit.type};if(contact.resize)contact.part=b;}return true;
          }
          found=true;
          const normal=touch.normal,into=normal?-(normal[0]*contact.motion[0]+normal[2]*contact.motion[1]):0;
          const score=into>0?2+into:normal?1:0;
          if(score>best){best=score;contact.normal=normal;contact.depth=touch.depth;contact.block={x,y,z,id:hit.type};}
        }
      }
    }
  }
  return found;
}
function rigWheelGround(x,y,z,radius){
  let floor=-Infinity;
  for(const dx of [-radius,radius])for(const dz of [-radius,radius]){
    const a=Math.floor(x+dx),b=Math.floor(z+dz);if(!world.loaded(a,b))continue;
    const k=Math.floor(y+.04);
    for(let level=k;level>=Math.max(0,k-3);level--){
      const hit=getBlock(a,level,b);
      if(hit?.type==='water')continue;
      if(!solidBlock(hit)||isReplaceableCover(hit.type)||BLOCK_BY_ID.get(hit.type)?.partial)continue;
      // A block hidden inside a trunk/wall is not a surface. Vegetation is
      // not a step-up ramp; a vehicle falling on it still uses solid collision.
      if(!rigTreeBlock(hit.type)&&!solidBlock(getBlock(a,level+1,b)))floor=Math.max(floor,level+1);
      break;
    }
  }
  return Number.isFinite(floor)?floor:null;
}
function roadCrash(v,contact,speed){
  if(contact.person){
    if(speed>=2.4&&mode==='survival'&&worldTime>=(v.nextPersonImpact??0)&&!isDead()){
      v.nextPersonImpact=worldTime+.8;
      hurtSurvival(speed>=7?2:1,'vehicle',{x:v.x+.5,y:v.y,z:v.z+.5});
    }
    return 0;
  }
  const hit=contact.block;
  if(!hit||!inBuildRange(hit.y)||getBlock(hit.x,hit.y,hit.z)?.type!==hit.id)return 0;
  const leaf=!!saplingForLeaf(hit.id)||/_(?:leaves|needles)$/.test(hit.id);
  const wood=!!saplingForLog(hit.id)||/_(?:log|wood)$/.test(hit.id);
  const brittle=hit.id==='glass'||hit.id.endsWith('_glass');
  if(!leaf&&!wood&&!brittle)return 0;
  if(!contact.normal||Math.abs(contact.normal[1])>.65)return 0;
  const into=-(v.groundVx*contact.normal[0]+v.groundVz*contact.normal[2]);
  if(leaf?speed<.18:into<(wood?4.4:2.8))return 0;
  if(!setEditedBlock(hit.x,hit.y,hit.z,null))return 0;
  playRoomableBreak(hit.x,hit.y,hit.z,hit.id,null);
  if(mode==='survival'&&wood&&drops.normalCount()<MAX_WORLD_DROPS){
    drops.spawn({id:hit.id,count:1},{x:hit.x+.5,y:hit.y+.55,z:hit.z+.5,vy:1,delay:.4});
    saveDrops();
  }
  return leaf?.91:wood?.40:.64;
}
function queueArrivalDrop(v,plan){
  const falling=plan.restY<v.y-.01;
  v.landingGuard=falling&&!helmPowered(v);
  v.arrivalDrop=falling&&helmPowered(v)?{floor:plan.restY,vy:0}:null;
}
function updateRig(v,dt,controls){
  stepVehicleLeaks(v,dt,ambientWaterAt);
  const height=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
  if(!creativeFlying&&!player.gliding&&(v.pilot||player.grounded||player.velocityY<=0))recoverRigRider(v,height);
  const rider=!creativeFlying&&!player.gliding&&rigOnDeck(v,player);
  if(v.pilot&&!rider)leaveRigHelm(false);
  if(v.netPilot&&performance.now()-v.netPilot.at>550){v.netPilot=null;brakeVehicle(v);}
  const jump=pendingVehicleJump?.rig===v?pendingVehicleJump:null;
  const driveWeight=jump?(jump.sweepAt||jump.holding?0:warpDriveWeight(jump.until-performance.now())):1;
  const remote=v.netPilot?.input;
  const f=remote?remote[0]:controls&&v.running&&v.pilot?Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0):0;
  const s=remote?remote[1]:controls&&v.running&&v.pilot?Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0):0;
  const lift=remote?remote[2]:controls&&v.running&&v.pilot&&helmPowered(v)?Number(pressed.has('Space')||touch?.jumpHeld)-Number(pressed.has('KeyC')||touch?.sneaking):0;
  const body=rigRiderBox(player.x,player.y,player.z,height);
  const nextFeet=n=>{
    const q=vehicleOrigin(n,...vehicleLocal(v,player.x,player.y,player.z));
    const floor=rigSafeFooting(n,...q,height);
    if(floor!==null){q[1]=floor;return q;}
    if(!terrainPlayerCollides(...q,height)&&!vehicleCollides(n,rigRiderBox(...q,height)))return q;
    // A deck pitch change can squeeze an upright rider against their own cargo.
    // Find room on the same deck, but never nudge through solid world terrain.
    if(terrainPlayerCollides(...q,height)||vehicleDeckHeight(n,...q,.32)===null)return null;
    for(const d of [.045,.09,.15,.22])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const x=q[0]+dx*d,z=q[2]+dz*d,y=rigSafeFooting(n,x,q[1],z,height,.28);
      if(y!==null&&!terrainPlayerCollides((q[0]+x)*.5,Math.max(y,q[1]),(q[2]+z)*.5,height))return [x,y,z];
    }
    return null;
  };
  if(v.landingGuard&&!v.groundFall)v.landingGuard=false;
  const nearPeople=v.landingGuard||v.arrivalDrop?[...(roomWorld?.avatars.values()??[])].filter(a=>performance.now()-a.at<950&&vehicleDeckHeight(v,a.x,a.y,a.z,.33)===null):[];
  const touchesPerson=pose=>nearPeople.some(a=>vehicleCollides(pose,rigRiderBox(a.x,a.y,a.z,a.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT)));
  const wetPropellers=v.marine?wetVehiclePropellers(v,ambientWaterAt):0;let waterline=false;
  const blocked=(next,contact)=>{
    if(contact?.hardOnly)return rigTerrainBlocked(next,null,contact);
    if(v.marine&&wetPropellers>0&&!wetVehiclePropellers(next,ambientWaterAt)){waterline=true;return true;}
    if(rigTerrainBlocked(next,null,contact)||touchesPerson(next))return true;
    if(hatchClimb?.rig===v){const q=vehicleOrigin(next,...vehicleLocal(v,player.x,player.y,player.z));return terrainPlayerCollides(...q,height)||vehicleCollides(next,rigRiderBox(...q,height));}
    if(rider)return !nextFeet(next);
    if(vehicleCollides(next,body)){if(contact)contact.person=true;return true;}
    return false;
  };
  const carry=(_old,next)=>{
    if(hatchClimb?.rig===v){
      const q=vehicleOrigin(next,...vehicleLocal(v,player.x,player.y,player.z));
      if(Number.isFinite(player.jumpOrigin))player.jumpOrigin+=q[1]-player.y;
      [player.x,player.y,player.z]=q;return;
    }
    if(!rider)return;
    // Carry the rider's feet with the deck, not their facing or camera.
    const p=nextFeet(next);if(!p)return;if(Number.isFinite(player.jumpOrigin))player.jumpOrigin+=p[1]-player.y;
    if(playerStepRamp?.vehicle===v&&v.yaw===next.yaw&&v.pitch===next.pitch&&v.roll===next.roll&&v.divePitch===next.divePitch){
      const ramp=playerStepRamp,dy=p[1]-player.y,yAt=ramp.yAt;
      ramp.x+=p[0]-player.x;ramp.z+=p[2]-player.z;ramp.yAt=d=>yAt(d)+dy;
    }else playerStepRamp=null;
    [player.x,player.y,player.z]=p;
  };
  // Move only in checked angular steps, carrying feet along the same rigid frame.
  const turnClear=(next,issue)=>!rigTerrainBlocked(next,null,issue)&&!touchesPerson(next)&&
    (rider?!!nextFeet(next):!vehicleCollides(next,body));
  const applyTurn=(next,issue={allParts:true})=>{
    if(!turnClear(next,issue))return false;
    carry(v,next);Object.assign(v,{y:next.y,yaw:next.yaw,pitch:next.pitch,roll:next.roll,divePitch:next.divePitch});return true;
  };
  if(v.dockAlign){
    const a=v.dockAlign,elapsed=Math.min(1,a.t+dt/.7),from=a.t;
    const steps=Math.max(1,Math.ceil((elapsed-from)*1.5*(Math.abs(a.turn)+Math.abs(a.pitch)+Math.abs(a.roll)+Math.abs(a.divePitch))*(v.turnRadius??1)/.12));
    for(let i=1;i<=steps;i++){
      const p=from+(elapsed-from)*i/steps,k=p*p*(3-2*p);
      const next={...v,yaw:p===1?a.endYaw:a.yaw+a.turn*k,pitch:a.pitch*(1-k),roll:a.roll*(1-k),divePitch:a.divePitch*(1-k)};
      const issue={allParts:true};
      if(applyTurn(next,issue))continue;
      // Keep a tire from sweeping through the ground as the frame levels.
      // Only rise from floor contact and only if both poses are clear.
      const hit=issue.block;
      if(!helmPowered(v)&&issue.normal?.[1]>.55&&hit&&
        !solidBlock(getBlock(hit.x,hit.y+1,hit.z))){
        let clear=false;
        for(const rise of [.018,.04,.075,.12,.20,.32,.50,.76,1.10]){
          if(v.y+rise>a.y+1.10)break;
          const lifted={...v,y:v.y+rise},liftIssue={allParts:true};
          if(!turnClear(lifted,liftIssue)){
            if(!liftIssue.block||!(liftIssue.normal?.[1]>.55))break;
            continue;
          }
          if(!applyTurn({...next,y:lifted.y}))continue;
          clear=true;break;
        }
        if(clear)continue;
      }
      v.dockAlign=null;
      showToast(rigFailure('Docking rotation is blocked. Move the vehicle clear.',hit?[[hit.x,hit.y,hit.z]]:[]).message);
      return !!v.pilot;
    }
    a.t=elapsed;
    if(elapsed===1){
      v.dockAlign=null;
      try{showToast(dockRig(a.actor,true));}catch(e){showToast(e.message);}
    }
    return !!v.pilot;
  }
  if(jump&&driveWeight<1){
    const drag=driveWeight===0?0:Math.exp(-(1-driveWeight)*6*dt);
    for(const axis of ['vx','vy','vz','groundVx','groundVz','groundVy','speed','roadSpeed'])v[axis]=(v[axis]??0)*drag;
    if(driveWeight===0){
      const enabled=v.running&&(!!remote||v.pilot&&controls);
      const free=remote?!!remote[6]:pressed.has('AltLeft')||pressed.has('AltRight');
      const camera=remote?remote[4]:player.yaw,old=v.yaw??0;
      const turn=v.marine?0:helmLatches(v)?(enabled?stepHelmTrim(v,'turn',s,dt):(v.helmTrim?.turn??0)/20):enabled?s:0;
      v.yawVelocity=heldVehicleYawRate(v,dt,{turn,wetPropellers,aim:enabled&&!free?{yaw:camera}:null});
      if(Math.abs(v.yawVelocity)<.010&&!turn&&!(v.marine&&enabled&&!free))v.yawVelocity=0;
      const delta=v.yawVelocity*dt;
      const steps=Math.max(1,Math.ceil(Math.abs(delta)*(v.turnRadius??1)/.12));
      for(let i=0;i<steps&&delta;i++){
        const n=old+delta*(i+1)/steps;
        if(!applyTurn({...v,yaw:Math.atan2(Math.sin(n),Math.cos(n))})){v.yawVelocity=0;break;}
      }
      return !!v.pilot;
    }
  }
  if(v.arrivalDrop){
    const fall=v.arrivalDrop;
    fall.vy=Math.min(12,fall.vy+14*dt);
    const next={...v,y:Math.max(fall.floor,v.y-fall.vy*dt)};
    if(next.y<v.y){
      if(blocked(next,null)){
        fall.vy=0;return !!v.pilot;
      }
      carry(v,next);v.y=next.y;
    }
    if(v.y<=fall.floor+.001){v.arrivalDrop=null;queueSave(false);}
    return !!v.pilot;
  }
  const active=v.running&&(!!remote||v.pilot&&controls);
  const fill=wetPropellers?(v.leaks??[]).reduce((n,r)=>Math.max(n,r.fill),0):0;
  const sinking=Math.max(0,(fill-.85)/.15)*.70;
  const strafe=remote?(v.marine?remote[3]||remote[1]:remote[3]):active?Math.max(-1,Math.min(1,
    Number(pressed.has('AirKeyE')||v.marine&&pressed.has('KeyD'))-
    Number(pressed.has('AirKeyQ')||v.marine&&pressed.has('KeyA'))+(v.marine?touch?.axis.x??0:0))):0;
  let blockedReason=null;
  const latched=v.running&&!!v.helmTrim&&helmLatches(v);
  const latchedMoving=latched&&(v.helmTrim.power||v.helmTrim.turn);
  const coasting=Math.hypot(v.vx??0,v.vy??0,v.vz??0,v.yawVelocity??0)>.012;
  const driveGround=!helmPowered(v);
  const skillPilot=mode==='survival'&&(!roomWorld||roomWorld.isHost)&&!debugFlight&&!remote&&!!v.pilot&&active&&rider&&!jump;
  const driver=skillPilot?driverHandling(skillBonus):null;
  const driveStart=skillPilot?{x:v.x,z:v.z}:null;
  let trainingThrust=false;
  if(driveGround&&(v.blockedReason==='obstacle'||worldTime>=(v.nextTreeCheck??0))){
    v.nextTreeCheck=worldTime+.16;
    // Older saves or a newly loaded chunk can already have a wheel inside a trunk.
    // Prefer a short sideways move that reduces the overlap; do not lift the chassis.
    const overlap={treeScan:true};rigTerrainBlocked(v,null,overlap);
    if(overlap.depth>.002&&overlap.normal){
      const [nx,,nz]=overlap.normal,size=Math.hypot(nx,nz),distance=Math.min(.11,Math.max(.01,dt*6),overlap.depth+.005);
      if(size>.5){
        const next={...v,x:v.x+nx/size*distance,z:v.z+nz/size*distance};
        const remaining={treeScan:true};rigTerrainBlocked(next,null,remaining);
        if((remaining.depth??0)<overlap.depth-.0005&&!rigTerrainBlocked(next,null,{skipTrees:true})
          &&(rider?!!nextFeet(next):!vehicleCollides(next,body))){
          carry(v,next);v.x=next.x;v.z=next.z;
        }
      }
    }
  }
  if(driveGround){
    // Tires can grip a solid lake or river bed, never the liquid surface.
    const wet=v.wheels.reduce((n,w)=>n+Number(ambientWaterAt(...vehicleOrigin(v,...wheelHub(w,.4)))),0);
    trainingThrust=Math.abs(f)>.05;
    blockedReason=driveVehicle(v,dt,{forward:f*driveWeight,turn:s,waterGrip:wet/Math.max(1,v.wheels.length),driver},rigWheelGround,blocked,carry,(hit,speed)=>roadCrash(v,hit,speed));
    for(const w of v.wheels){
      const [x,y,z]=vehicleOrigin(v,...wheelHub(w)),floor=rigWheelGround(x,y,z,.39);
      const travel=w.shockStroke*.5;
      const target=floor===null?-travel:Math.max(-travel,Math.min(travel,floor-vehicleBox(v,w)[1]));
      // Critically damped shock: continuous travel and no snap-back after cresting.
      const time=Math.min(dt,.045),rate=9,ds=(w.suspension??0)-target;
      const s=w.suspensionSpeed??0,j=s+rate*ds,e=Math.exp(-rate*time);
      w.suspension=target+(ds+j*time)*e;
      w.suspensionSpeed=(s-rate*j*time)*e;
    }
  }
  else if(!v.marine&&!active&&!sinking&&!latchedMoving&&!coasting)brakeVehicle(v);
  else{
    const forward=latched?(active?stepHelmTrim(v,'power',f,dt):v.helmTrim.power/20):f,
      turn=v.marine?0:latched?(active?stepHelmTrim(v,'turn',s,dt):v.helmTrim.turn/20):s;
    if(v.marine){
      const free=remote?!!remote[6]:active&&(pressed.has('AltLeft')||pressed.has('AltRight'));
      if(active&&!free)v.diveAim={yaw:remote?remote[4]:player.yaw,pitch:remote?remote[5]:player.pitch};
      else if(free&&!v.diveFreeLook)v.diveAim={yaw:(v.yaw??0)+rigFacing(v.core)*Math.PI/2,pitch:v.divePitch??0};
      v.diveFreeLook=free;
    }
    const aim=v.marine&&(active||latched&&forward!==0)?v.diveAim:null;
    trainingThrust=(!v.marine||wetPropellers>0)&&(Math.abs(forward)>.05||Math.abs(strafe)>.05);
    blockedReason=driveAirship(v,dt,{forward:forward*driveWeight,strafe:strafe*driveWeight,lift:lift*driveWeight,turn,wetPropellers,sinking,aim,driver},blocked,carry);
    if(v.marine&&!wetPropellers&&!forward&&!strafe&&!turn&&!lift)blockedReason=null;
    if(v.marine&&!wetPropellers&&(forward||strafe||turn||lift))blockedReason='dry-propeller';
    else if(blockedReason&&waterline)blockedReason='waterline';
  }
  if(blockedReason&&v.blockedReason!==blockedReason&&worldTime>=(v.nextBlockNotice??0)){
    const messages={waterline:'Waterline reached. Keep a propeller underwater to move.','dry-propeller':'Water Propellers must be submerged and outside the sealed cabin.',wheels:'Wheels need ground contact. Fit low wheels at 3 separated corners.',step:'Ground is too steep for the wheels.',
      obstacle:'The chassis or rider is blocked. Back up or clear the path.',overhead:'The vehicle cannot rise: check overhead clearance.',
      'air-obstacle':'Vehicle blocked. Hold Jump to lift above the terrain.',
      'turn-blocked':'Not enough space to turn. Strafe away from the wall with Q or E.'};
    showToast(messages[blockedReason]??'Vehicle path is blocked.');v.nextBlockNotice=worldTime+2;
  }
  v.blockedReason=blockedReason;
  if(driveStart&&!blockedReason&&!v.groundFall)mastery.gainActivity('driving',driveExperience(dt,trainingThrust,driveStart,v));
  if(!v.pilot)return false;
  const aim=player.yaw-player.facingYaw;
  player.headYaw=Math.max(-1.36,Math.min(1.36,Math.atan2(Math.sin(aim),Math.cos(aim))));
  player.headPitch=player.pitch;
  player.velocityX=player.velocityY=player.velocityZ=0;
  player.moving=player.sprinting=false;
  return true;
}
function tickSurvivalVitals(dt,distance,sprinting,deck,swimming=false){
  const sprintCost=(skill('endurance')?.75:1)*(skill('trailborn')?.80:1)*(skill('second_wind')?.90:1)*(1-skillBonus('ration'));
  const movingCost=(1-skillBonus('footFuel'))*(swimming?(skill('swim_kick')?.85:1)*(1-skillBonus('swimFuel')):player.sneaking?(skill('sneakstep')?.80:1):skill('footwork')?.90:1);
  const event=vitals.activity(dt,distance,sprinting,!shadeExposure.exposed,sprintCost,deck,movingCost);
  if(event==='starve')hurtSurvival(1,'hunger');
  else if(event)paintLife();
  else if(Math.ceil(vitals.food*10)!==Math.ceil(lastFood*10)||Math.ceil(vitals.saturation*10)!==Math.ceil(lastBuffer*10))paintFood();
}
function actionWalking(){return started&&!debugFlight&&!rigPick&&!platformDemo?.pilot&&!isDead();}
// Target lock and player-side melee dodge protection remain local Survival only.
function actionStyle(){return actionWalking()&&mode==='survival'&&!roomWorld;}
function resetActionMovement(){actionDodge.reset();actionOrbitFacing.reset();actionLock=null;actionLostSight=0;actionReticle.hidden=true;}
function actionVisible(m){return mobSight(player.x,player.y+player.eyeHeight,player.z,m.x,m.y+(m.day?.8:1.52),m.z);}
function toggleActionLock(){
  if(!playing||!viewMode||!actionStyle()||liveWorldMenu()||!ui.pause.hidden)return;
  if(actionLock){actionLock=null;return;}
  actionLock=lockTarget(player,mobs.mobs,actionVisible);actionLostSight=0;
  if(!actionLock)showToast('No enemy in view to lock onto');
}
function actionInputs(){return [Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0),
  Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0)];}
function startActionDodge(){
  if(!actionStyle()||!playing||!ui.pause.hidden||liveWorldMenu()||!player.grounded||player.sneaking||player.gliding||mantle||hatchClimb||traversal.rope||traversal.wall||
    waterContact(player,waterAt).wet||lavaWadeDepth(player,world.lavaSurface)>0||rigOnDeck(platformDemo,player))return false;
  let [f,s]=actionInputs();if(Math.hypot(f,s)<.12){f=1;s=0;}
  const y=player.yaw;
  if(!actionDodge.start(Math.sin(y)*f+Math.cos(y)*s,-Math.cos(y)*f+Math.sin(y)*s))return false;
  playerStepRamp=null;runMomentum.reset();player.velocityX=player.velocityZ=0;resetPlayerImpulse(player);
  return true;
}
function updateActionLock(dt,enabled){
  const m=actionLock;if(!m)return;
  const x=m.x-player.x,z=m.z-player.z,d=Math.hypot(x,z);
  if(!enabled||!viewMode||!mobs.mobs.includes(m)||d>14||Math.abs(m.y-player.y)>6){actionLock=null;return;}
  actionLostSight=actionVisible(m)?0:actionLostSight+dt;
  if(actionLostSight>.42){actionLock=null;return;}
  player.yaw=approachAngle(player.yaw,Math.atan2(x,-z),dt,20);
  const targetY=m.y+(m.day?.78:1.35);
  const fromY=player.y+player.eyeHeight-(EYE_HEIGHT-1.25);
  const aim=Math.atan2(targetY-fromY,Math.max(.3,d));
  player.pitch+=(Math.max(-.8,Math.min(.8,aim))-player.pitch)*(1-Math.exp(-12*dt));
}
function updatePlayer(dt,controls=true) {
  if(!controls||!traversalReady())clearTraversal(traversal);
  const actionOn=actionStyle();
  if(actionOn)actionDodge.tick(dt);else if(actionLock||actionDodge.cooldown>0)resetActionMovement();
  updateActionLock(dt,actionOn&&controls);
  const supportRig=platformDemo;
  // Resolve rising feet before advancing the deck. Otherwise the collision
  // sweep mistakes the pre-jump feet for a blocker and brakes a climbing ship.
  const riseFirst=!!supportRig&&riderLaunch===supportRig&&!player.grounded&&!player.gliding&&
    !creativeFlying&&!mantle&&!hatchClimb&&player.velocityY>0&&!waterContact(player,waterAt).wet;
  const preRise=riseFirst?{y:player.y,vy:player.velocityY}:null;
  if(preRise)stepVertical(player,dt,playerCollides);
  riderMotion=supportRig?{rig:supportRig,before:supportPose(supportRig),dt}:null;
  if(platformDemo?.assembled&&(roomWorld&&!roomWorld.isHost?stepRoomRigGuest(platformDemo,dt):
    !(roomWorld?.isHost&&document.hidden&&(platformDemo.netPilot||platformDemo.arrivalDrop||platformDemo.dockAlign))&&updateRig(platformDemo,dt,controls))){
    if(mode==='survival'&&player.grounded&&!isDead()){
      stepShadeExposure(dt);
      if(!isDead())tickSurvivalVitals(dt,0,false,driverAboard()?driverDeckPerks(skillBonus):null);
    }
    return;
  }
  if(platformDemo&&!platformDemo.assembled){
    const height=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
    const riding=!creativeFlying&&!player.gliding&&(onPlatform(platformDemo,player)||playerStepRamp?.vehicle===platformDemo);
    const body=[player.x-PLAYER_RADIUS,player.y,player.z-PLAYER_RADIUS,player.x+PLAYER_RADIUS,player.y+height,player.z+PLAYER_RADIUS];
    stepPlatform(platformDemo,player,dt,{
      riding,blocked:(v,x,y,z)=>platformTerrainBlocked(v,x,y,z)||!riding&&platformBoxCollision(v,body,x,y,z),
      bodyBlocked:(x,y,z)=>terrainPlayerCollides(x,y,z,height),
      onCarry:(dx,dy)=>{
        if(!playerStepRamp)return;
        playerStepRamp.x+=dx;
        const old=playerStepRamp.yAt;
        playerStepRamp.yAt=d=>old(d)+dy;
      },
    });
  }
  const walkingSupport=!creativeFlying&&!player.gliding&&rigOnDeck(platformDemo,player)?platformDemo:null;
  const oldX = player.x, oldZ = player.z;
  const beforeWater=waterContact(player,waterAt);
  const lavaDepth=beforeWater.wet||creativeFlying||player.gliding?0:lavaWadeDepth(player,world.lavaSurface);
  const forwardInput = controls?Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0):0;
  const sideInput = controls?Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0):0;
  const lavaContact=lavaDepth>0?waterContact(player,lavaAt):null;
  const lavaStroke=controls&&(pressed.has('Space')||pressed.has('KeyC')||touch?.jumpHeld||touch?.sneaking||
    forwardInput>.025&&Math.abs(player.pitch)>.23);
  const lavaSwim=!!lavaContact&&(lavaContact.submergence>=.75||lavaDepth>.16&&(lavaStroke||player.lavaSwimming));
  player.lavaSwimming=lavaSwim;
  const actionFeet=actionWalking()&&!walkingSupport&&!beforeWater.wet&&!creativeFlying&&!player.gliding;
  if(!actionFeet||!controls||lavaDepth>0)actionDodge.cancel();
  const dashing=actionFeet&&actionDodge.active;
  const magnitude = Math.hypot(forwardInput, sideInput);
  const length = Math.max(1, magnitude);
  const forward = [Math.sin(player.yaw), -Math.cos(player.yaw)];
  const side = [Math.cos(player.yaw), Math.sin(player.yaw)];
  if(player.gliding&&!cpmElytra.checked){player.gliding=false;player.verticalTick=.05;}
  const wantsSneak=controls&&(pressed.has('KeyC')||touch?.sneaking);
  player.sneaking=!creativeFlying&&!player.gliding&&(isSneaking(player,wantsSneak,playerCollides)||
    playerCollides(player.x,player.y,player.z,PLAYER_HEIGHT)&&!playerCollides(player.x,player.y,player.z,SNEAK_HEIGHT));
  player.eyeHeight+=((player.gliding?.91:player.sneaking?SNEAK_EYE:EYE_HEIGHT)-player.eyeHeight)*(1-Math.exp(-18*dt));
  player.sprinting = lavaDepth===0&&!creativeFlying&&!player.gliding&&!player.sneaking&&!dashing&&hasSprintInput(sprintToggled,viewMode!==0||actionFeet,forwardInput,magnitude);
  const runActive=player.sprinting&&!beforeWater.wet&&!mantle;
  const holdingJump=controls&&(pressed.has('Space')||touch?.jumpHeld);
  mantleHold=holdingJump?Math.min(.4,mantleHold+dt):0;
  const deckPace=walkingSupport?.assembled&&driverAboard(walkingSupport)?driverDeckPerks(skillBonus).pace:1;
  const baseSpeed=actionFeet?(player.sneaking?2.45:player.sprinting?ACTION_RUN:ACTION_WALK):deckPace*(creativeFlying?(sprintToggled?15.5:10.9):player.sneaking?4.32*.30:player.sprinting?RUN_SPEED*runMomentum.multiplier:4.32);
  const speed=baseSpeed*lavaWadePace(lavaDepth);
  const tx=(forward[0]*forwardInput+side[0]*sideInput)/length*speed;
  const tz=(forward[1]*forwardInput+side[1]*sideInput)/length*speed;
  const hasInput=magnitude>.025;

  const wasGrounded=player.grounded,fallSpeed=preRise?.vy??player.velocityY,oldY=preRise?.y??player.y,wasGliding=player.gliding;
  let blockedTall=false,climbing=false,swimIntent=false;
  if(beforeWater.wet||lavaSwim)playerStepRamp=null;
  const ladder=controls&&!creativeFlying&&!player.gliding&&!beforeWater.wet&&!lavaSwim&&!mantle&&!hatchClimb?ladderContact(player,world.getMeshType,PLAYER_RADIUS):null;
  activeLadder=null;
  if(ladder){
    clearTraversal(traversal);playerStepRamp=null;riderLaunch=null;resetPlayerImpulse(player);runMomentum.reset();
    climbing=stepLadder(player,dt,ladder,{forward:forwardInput,side:sideInput,jump:holdingJump,down:wantsSneak,
      wishX:(forward[0]*forwardInput+side[0]*sideInput)/length,wishZ:(forward[1]*forwardInput+side[1]*sideInput)/length,collides:playerCollides});
    if(climbing){activeLadder=ladder;ladderPhase+=Math.abs(player.y-oldY)*3.5;vitals.resetFall();actionDodge.cancel();}
  }
  const traverse=!climbing&&controls&&traversalReady()&&!dashing&&!beforeWater.wet&&!lavaSwim&&!mantle&&!hatchClimb&&!wantsSneak;
  if(!traverse)clearTraversal(traversal);
  else{
    recoverGrip(traversal,dt,wasGrounded);
    climbing=stepGrip(traversal,player,dt,{held:holdingJump,eligible:!walkingSupport,wish:cameraDirection(),
      forward:forwardInput,side:sideInput,ray:gripRay,collides:playerCollides,height:PLAYER_HEIGHT,radius:PLAYER_RADIUS,
      onGrab:()=>{playerStepRamp=null;riderLaunch=null;player.jumpOrigin=player.y;runMomentum.reset();vitals.resetFall();movementPose.jump();}});
    if(climbing)player.sprinting=false;
    if(traversal.rope){
      if(selectedVisual()!==HOOK_ITEM)traversal.rope=null;
      else if(stepHook(traversal,player,dt,validHook,applyPlayerImpulse))playerStepRamp=null;
    }
  }
  if(!climbing&&!traversal.rope&&!hatchClimb&&!mantle&&!creativeFlying&&!player.gliding&&!wantsSneak&&mantleHold>=.16&&
    (beforeWater.wet||player.pitch>.2||!wasGrounded)&&platformDemo?.assembled&&!platformDemo.marine){
    const v=platformDemo;
    hatchClimb=planVehicleHatchClimb(v,[player.x,player.y,player.z],cameraDirection(),PLAYER_HEIGHT,
      p=>playerCollides(...p,PLAYER_HEIGHT));
    if(hatchClimb){playerStepRamp=null;player.jumpOrigin=player.y;movementPose.jump();}
  }
  if(hatchClimb){
    const m=hatchClimb,t=Math.min(1,m.t+dt/m.duration);
    if(platformDemo===m.rig&&hatchInfo(m.rig.blocks.get(m.key)?.id)?.open){
      const point=vehicleHatchPoint(m,t);
      if(!playerCollides(...point,PLAYER_HEIGHT)){
        const lastY=player.y;
        [player.x,player.y,player.z]=point;
        Object.assign(player,{grounded:t===1,velocityX:0,velocityY:0,velocityZ:0,verticalTick:.05});
        if(Number.isFinite(player.jumpOrigin))player.jumpOrigin+=player.y-lastY;
        player.sprinting=false;m.t=t;climbing=true;
      }
    }
    if(!climbing||t===1)hatchClimb=null;
  }
  if(!traversal.armed&&!traversal.rope&&!dashing&&!climbing&&!rigOnDeck(platformDemo,player)&&!creativeFlying&&!player.gliding&&!mantle&&!playerStepRamp&&!wantsSneak&&hasInput&&mantleHold>=MANTLE_HOLD){
    mantle=planMantle(player,tx,tz,playerCollides,beforeWater.wet?{headUnder:beforeWater.headUnder,at:waterAt}:lavaSwim?{headUnder:lavaContact.headUnder,at:lavaAt}:null);
    if(mantle){
      runMomentum.reset();player.jumpOrigin=mantle.origin;movementPose.jump();player.sprinting=false;
    }
  }
  if(mantle&&!creativeFlying&&!player.gliding){
    const result=advanceMantle(player,mantle,dt,playerCollides);
    climbing=result!=='cancel';player.sprinting=false;
    if(result!=='moving'&&result!=='cancel'&&mode==='survival'&&controls)mastery.gainActivity('running',5*(skill('trail_xp')?1.3:1));
    if(result!=='moving')mantle=null;
    if(result==='cancel'){player.velocityX=player.velocityY=player.velocityZ=0;player.grounded=false;player.verticalTick=.05;}
  }
  if(creativeFlying){
    playerStepRamp=null;mantle=hatchClimb=null;player.grounded=false;riderLaunch=null;resetPlayerImpulse(player);
    const up=controls?Number(holdingJump)-Number(wantsSneak):0;
    stepCreativeFlight(player,dt,tx,tz,up,(x,y,z)=>playerCollides(x,y,z,PLAYER_HEIGHT));
  }else if(!climbing&&(beforeWater.wet||lavaSwim)){
    riderLaunch=null;absorbPlayerImpulse(player);
    player.sprinting=player.sneaking=false;
    const swimBoost=1;
    const wish=swimInput(forwardInput/length,player.pitch,Number(holdingJump)-Number(wantsSneak));
    const reducedForward=forwardInput*(1-wish.horizontal)/length*speed;
    swimIntent=hasInput||Math.abs(wish.lift)>.025;
    stepSwim(player,dt,[(tx-forward[0]*reducedForward)*swimBoost,(tz-forward[1]*reducedForward)*swimBoost],wish.lift,lavaSwim?lavaAt:waterAt,playerCollides,lavaSwim,previewClock*.001);
  }else if(player.gliding){absorbPlayerImpulse(player);playerStepRamp=null;mantle=null;stepGlide(player,dt,cameraDirection(),playerCollides);}
  else if(!climbing){
  if(player.grounded)groundImpulseFriction(player,dt);
  if(lavaDepth>0)applyLavaDrag(player,dt,lavaDepth,tx,tz,speed);
  else if(actionFeet&&!dashing)actionVelocity(player,tx,tz,speed,dt);
  else if(!dashing){
  const response=1-Math.exp(-dt*(player.grounded?(hasInput?22:32):8));
  player.velocityX+=(tx-player.velocityX)*response;
  player.velocityZ+=(tz-player.velocityZ)*response;
  if (!hasInput && Math.hypot(player.velocityX,player.velocityZ)<.04) player.velocityX=player.velocityZ=0;
  }
  // Use a checked diagonal climb rather than teleporting feet and easing only the camera.
  if(!traversal.rope&&!dashing&&!playerStepRamp&&hasInput&&player.grounded&&Math.hypot(player.impulseX??0,player.impulseZ??0)<.25){
    playerStepRamp=planStepRamp(player,tx,tz,playerCollides);
    if(playerStepRamp&&rigOnDeck(platformDemo,player))playerStepRamp.vehicle=platformDemo;
  }
  const ramp=playerStepRamp?advanceStepRamp(player,playerStepRamp,dt,tx,tz,playerCollides):null;
  if(ramp!=='moving')playerStepRamp=null;
  if(ramp!=='moving'&&ramp!=='done'){
    const rig=platformDemo,foot=rig?.assembled&&player.grounded?rigSafeFooting(rig,player.x,player.y,player.z,player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT,.035):null;
    if(foot!==null){player.y=foot;player.velocityY=0;}
    const impulse=Math.hypot(player.impulseX??0,player.impulseZ??0);
    // Interleave the short horizontal sweeps with gravity when carrying speed.
    const slices=impulse>.02&&!player.grounded?Math.min(24,Math.max(1,Math.ceil(impulse*dt/.11))):1;
    for(let slice=0;slice<slices;slice++){
    const time=dt/slices;
    if(foot===null&&!preRise)stepVertical(player,time,playerCollides);
    // The deck has already advanced for this tick; finish its lateral sweep before sticking to it.
    if(!wasGrounded&&player.grounded&&!rigOnDeck(rig,player))resetPlayerImpulse(player);
    let moveX=(player.velocityX+(player.impulseX??0))*time,moveZ=(player.velocityZ+(player.impulseZ??0))*time;
    if(dashing){actionDodge.move(player,time,playerCollides);continue;}
    if(player.sneaking&&player.grounded){
      const supported=(dx,dz)=>playerCollides(player.x+dx,player.y-.55,player.z+dz,.55);
      [moveX,moveZ]=clipSneakEdge(moveX,moveZ,supported);
    }
    const baseY=Number.isFinite(player.jumpOrigin)?player.jumpOrigin:player.y;
    const deck=platformDemo?.assembled&&rigOnDeck(platformDemo,player)?platformDemo:null;
    if(deck&&(Math.abs(deck.pitch)>.001||Math.abs(deck.roll)>.001||Math.abs(deck.divePitch??0)>.001)){
      const count=Math.max(1,Math.ceil(Math.hypot(moveX,moveZ)/.1));
      const move=(x,z)=>{
        const y=rigSafeFooting(deck,x,player.y,z,player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT,.19)??player.y;
        if(playerCollides(x,y,z))return false;
        Object.assign(player,{x,y,z});return true;
      };
      for(let i=0;i<count;i++){
        if(moveX&&!move(player.x+moveX/count,player.z)){player.velocityX=player.impulseX=0;moveX=0;}
        if(moveZ&&!move(player.x,player.z+moveZ/count)){player.velocityZ=player.impulseZ=0;moveZ=0;}
      }
    }else blockedTall=sweepRunXZ(player,moveX,moveZ,playerCollides,baseY,runActive,axis=>{player[axis==='x'?'impulseX':'impulseZ']=0;})||blockedTall;
    }
    if(blockedTall){
      runMomentum.reset();
      const v=Math.hypot(player.velocityX,player.velocityZ);
      if(v>RUN_SPEED){player.velocityX*=RUN_SPEED/v;player.velocityZ*=RUN_SPEED/v;}
    }
  }
  }
  if(walkingSupport&&platformDemo===walkingSupport&&!climbing&&!playerStepRamp&&
    !rigOnDeck(walkingSupport,player)&&!terrainPlayerCollides(player.x,player.y-.055,player.z,.055)){
    player.grounded=false;player.verticalTick=.05;riderLaunch=walkingSupport;inheritRiderMotion(walkingSupport);
  }
  const {wet,headUnder:submerged}=waterContact(player,waterAt);
  if(beforeWater.wet!==wet&&!creativeFlying&&worldTime-lastSplashTime>=.2){
    const displacement=Math.hypot(player.x-oldX,player.y-oldY,player.z-oldZ);
    if(displacement>.001&&displacement<2){
      const anchor=wet?player:{x:oldX,y:oldY,z:oldZ};
      const surface=waterlineForSplash(anchor,waterAt,ambientWaterAt,
        (x,y,z)=>solidBlock(getBlock(Math.floor(x),Math.floor(y),Math.floor(z))));
      if(surface){
        lastSplashTime=worldTime;
        const speed=displacement/Math.max(dt,.001);
        const strength=wet?Math.min(1,Math.max(.22,speed/13,-fallSpeed/16)):.18;
        const quality=gameOptions.values.debrisQuality;
        if(quality!=='off')fragments.splash(surface,strength,quality==='low'||quality==='auto'&&touch?.enabled);
        foley.play(wet?'land':'swim','water',wet?.40+strength*.60:.31);
      }
    }
  }
  const afterLava=lavaSwim?waterContact(player,lavaAt):null;
  const landedInWater=wet||beforeWater.wet||crossesWater({x:oldX,y:oldY,z:oldZ},player,waterAt);
  const liquidCushion=landedInWater||lavaSwim;
  if(!wasGrounded&&player.grounded&&fallSpeed<0&&!liquidCushion){cpmLandingUntil=previewClock+110;cpmLandingSpeed=fallSpeed;}
  if(mode==='survival') {
    const x=Math.floor(player.x),z=Math.floor(player.z),heatY=Math.floor(player.y+.10);
    const inLava=player.y+.10-heatY<world.lavaSurface(x,heatY,z);
    const onMagma=player.grounded&&!player.sneaking&&getBlock(x,Math.floor(player.y-.04),z)?.type==='magma_block';
    if((inLava||onMagma)&&worldTime>=nextHeatDamage){
      nextHeatDamage=worldTime+(inLava?.60:.85);hurtSurvival(inLava?3:1,inLava?'lava':'magma');
      if(isDead())return;
    }
    landingTiming.step(dt,wantsSneak&&!liveWorldMenu(),!wasGrounded&&fallSpeed<0&&!landedInWater&&!wasGliding&&!climbing);
    if(liquidCushion)vitals.resetFall();
    const hurt=liquidCushion?0:vitals.motion(oldY,player.y,player.grounded,wasGliding);
    if(hurt){
      const {damage,grade}=landingTiming.resolve(hurt*(skill('grip')?.85:1)*(skill('ledge_assist')?.9:1)*(1-skillBonus('fallPad')),skill('tumble'));
      if(damage>0){hurtSurvival(damage,'fall');if(isDead())return;}
      if(grade&&controls)showToast(grade==='perfect'?'Perfect landing'+(damage>0?' · -'+damage.toFixed(1)+' HP':' · no damage'):'Soft landing · -'+damage.toFixed(1)+' HP');
    }
  }
  if(player.grounded){if(!wasGrounded)resetPlayerImpulse(player);riderLaunch=null;player.jumpOrigin=null;if(playerCollides(player.x,player.y,player.z,PLAYER_HEIGHT))player.sneaking=true;}
  let surface=null;
  if(player.grounded){
    const y=Math.floor(player.y-.07);
    surface=rigOnDeck(platformDemo,player)?{type:'oak_planks'}:getBlock(Math.floor(player.x),y,Math.floor(player.z));
    if(!surface){for(const [dx,dz] of [[-.25,-.25],[-.25,.25],[.25,-.25],[.25,.25]]){surface=getBlock(Math.floor(player.x+dx),y,Math.floor(player.z+dz));if(surface)break;}}
  }
  if(surface&&!wasGrounded&&fallSpeed<-3){foley.play('land',surface.type,Math.min(1.25,Math.abs(fallSpeed)/9));if(!wet)surfaceDust(surface.type,Math.min(1.7,Math.abs(fallSpeed)/5));}
  const traveledX = player.x - oldX, traveledZ = player.z - oldZ;
  const traveled = Math.hypot(traveledX, traveledZ);
  const actualSpeed=traveled/Math.max(dt,.001);
  player.cpmTravelX=traveledX/Math.max(dt,.001);player.cpmTravelZ=traveledZ/Math.max(dt,.001);
  runMomentum.step(dt,runActive&&!wet&&!climbing,player.grounded,actualSpeed>1.1,blockedTall);
  updatePaceMeter(actualSpeed,dt,controls);
  player.moving = (hasInput||player.gliding||dashing||actionFeet) && actualSpeed > .12;
  player.travel += traveled;
  // Leg phase advances only with real ground travel (rather than elapsed time or input).
  const advance=player.gaitPhase+(player.grounded?traveled*Math.PI/(player.sneaking?.64:player.sprinting?1.28:1.10):0);
  const footfall=Math.floor(advance/Math.PI)!==Math.floor(player.gaitPhase/Math.PI);
  player.gaitPhase=advance; // Keep full travel cycles for tracks at different periods.
  if(mode==='survival'){
    stepShadeExposure(dt);if(isDead())return;
    if(controls&&hasInput&&traveled>0&&(player.grounded||wet))mastery.gainActivity('running',traveled*(runActive?.24:wet?.16:.10)*(skill('trail_xp')&&(runActive||climbing)?1.3:1));
    tickSurvivalVitals(dt,traveled,player.sprinting,driverAboard()?driverDeckPerks(skillBonus):null,wet&&!lavaSwim);
    if(isDead())return;
  }
  movementPose.update(dt,hasInput,player.grounded,player.moving,player.sprinting,actualSpeed/speed);
  player.airPose=cpmLocomotion.step(player,oldY,movementPose.motion,{wet:wet||!!afterLava?.wet,submerged:submerged||!!afterLava?.headUnder,swimIntent,waterInterrupted:liquidCushion,flying:creativeFlying,glideInterrupted:wasGliding});
  const targetTilt=player.gliding?-Math.PI/2+player.pitch*.7:0;
  player.glideTilt+=(targetTilt-player.glideTilt)*(1-Math.exp(-18*dt));
  const desiredGait = movementPose.amount*(player.sneaking?.55:1);
  const style = movementPose.motion==='run'?2:movementPose.motion==='walk'?(player.sneaking?3:1):0;
  if (gaitTarget !== style) { gaitTarget=style; gaitFrom=gaitWeight; gaitStart=previewClock; }
  gaitWeight=gaitFrom+(desiredGait-gaitFrom)*easing((previewClock-gaitStart)/POSE_BLEND_MS);
  const wakeQuality=gameOptions.values.debrisQuality;
  if(wet&&beforeWater.wet&&!submerged&&!creativeFlying&&swimIntent&&traveled>.0001&&wakeQuality!=='off'){
    swimWakeDistance+=traveled;
    const low=wakeQuality==='low'||wakeQuality==='auto'&&touch?.enabled;
    const spacing=low?.72:.46;
    if(swimWakeDistance>=spacing){
      swimWakeDistance%=spacing;
      const top=waterlineForSplash(player,waterAt,ambientWaterAt,
        (x,y,z)=>solidBlock(getBlock(Math.floor(x),Math.floor(y),Math.floor(z))));
      if(top&&top.y>=player.y+.24)fragments.wake(top,traveledX/traveled,traveledZ/traveled,
        (x,y,z)=>waterAt(x,y-.03,z)&&ambientWaterAt(x,y-.03,z)&&!ambientWaterAt(x,y+.04,z)&&
          !solidBlock(getBlock(Math.floor(x),Math.floor(y+.04),Math.floor(z))),low);
    }
  }else swimWakeDistance=0;
  if(wet&&swimIntent){
    swimSoundDistance+=Math.hypot(traveled,player.y-oldY);
    if(swimSoundDistance>=.83){
      swimSoundDistance%=.83;
      foley.play('swim','water',submerged ? .64 : .84);
      if(submerged&&wakeQuality!=='off'){
        const dx=traveled>.01?traveledX/traveled:forward[0],dz=traveled>.01?traveledZ/traveled:forward[1];
        fragments.bubbles({x:player.x,y:player.y+Math.min(1.10,player.eyeHeight-.24),z:player.z},
          dx,dz,waterAt,wakeQuality==='low'||wakeQuality==='auto'&&touch?.enabled);
      }
    }
  }else{
    swimSoundDistance=0;
    if(!wet&&player.grounded&&player.moving&&surface&&footfall){
      foley.play('step',surface.type,(player.sneaking?.42:player.sprinting?1.07:.84)*footstepVolume/100);
      if(player.sprinting&&/grass|dirt|sand|soil|gravel|snow|moss/.test(surface.type))surfaceDust(surface.type,.46);
    }
  }
  const forwardOnly=viewMode!==0&&orbitForwardOnly;
  const travelYaw=player.moving?Math.atan2(traveledX,-traveledZ):null;
  const timedOrbit=viewMode!==0&&!orbitForwardOnly&&!wet&&!climbing&&actionFeet&&!rigOnDeck(platformDemo,player);
  // Use the performed swing/use state, not just a pressed mouse button.
  const usingHands=started&&playing&&controls&&(worldTime-handSwingStart<handDuration()+.06||!!weaponUse||!!activeMeleeGuard()||!!(miningHeld&&currentTarget&&!digMeter.hidden));
  const followOrbit=actionOrbitFacing.follows(timedOrbit,hasInput||player.moving||dashing||!player.grounded||!!actionLock||usingHands,controls?dt:0);
  const freeOrbit=timedOrbit&&!followOrbit;
  // A released orbit camera must not pull or recenter the last avatar pose.
  if(!freeOrbit){
    const fpsNeck=viewMode===0&&!debugFlight&&!rigPick&&!player.gliding&&!wet&&!climbing&&!walkingSupport&&!platformDemo?.pilot;
    // While following in Orbit, camera aim can also lead the torso by 45 degrees.
    const headFirst=fpsNeck||followOrbit&&!actionLock;
    // In FPS the body stays square to the camera during movement, including strafing.
    const strafeOffset=viewMode===0&&actionFeet&&hasInput?0:followOrbit&&(Math.abs(sideInput)>.025||Math.abs(forwardInput)>.025)?Math.atan2(sideInput,Math.abs(forwardInput)):null;
    const turn=headFirst?turnFirstPersonAvatar(player.facingYaw,player.yaw,dt,usingHands,strafeOffset):
      turnAvatar(player.facingYaw,player.headYaw,player.yaw,timedOrbit||actionLock?null:travelYaw,
        viewMode===0||!!actionLock,dt,forwardOnly,forwardInput>.05||player.gliding);
    player.facingYaw=turn.facingYaw;player.headYaw=turn.headYaw;
    player.headPitch+=(player.pitch-player.headPitch)*(1-Math.exp(-22*dt));
  }
  if (player.y < WORLD_FLOOR-5) {
    if(mode==='survival'){hurtSurvival(MAX_HEALTH,'void');return;}
    player.x = 7.5;
    player.z = 0.5;
    player.y = groundHeight(7,0) + 1.01;
    player.velocityX = player.velocityY = player.velocityZ = 0;
    player.grounded=player.moving=player.gliding=false;player.jumpOrigin=null;player.glideTilt=0;movementPose.reset();cpmLocomotion.reset();
    showToast('Returned to the starting point');
  }
}

function wildlifeGround(x,z,nearY,species,preview=false,exact=false){
  const bx=Math.floor(x),bz=Math.floor(z),r=species.radius*.82;
  const minX=Math.floor(x-r),maxX=Math.floor(x+r),minZ=Math.floor(z-r),maxZ=Math.floor(z+r);
  for(let px=minX;px<=maxX;px++)for(let pz=minZ;pz<=maxZ;pz++)if(!preview&&!wildTerrainLoaded(px,pz))return null;
  const base=nearY===null?groundHeight(bx,bz)+1:Math.floor(nearY+.002);
  const offsets=exact?[0]:nearY===null?[0,1,-1,2,-2]:[0,1,-1];
  for(const dy of offsets){
    const y=base+dy,support=wildBlock(bx,y-1,bz);
    if(!solidBlock(support)||isChest(support.type)||/log|leav|needles|cactus/.test(support.type))continue;
    let clear=true;
    for(let px=minX;px<=maxX&&clear;px++)for(let pz=minZ;pz<=maxZ&&clear;pz++)
      for(let py=y;py<=Math.floor(y+species.height+.12);py++){
        const block=wildBlock(px,py,pz);
        if(solidBlock(block)||block?.type==="water"||exact&&['sea_kelp','lava'].includes(block?.type)){clear=false;break;}
      }
    if(clear)return y+.001;
  }
  return null;
}
// The spawn restriction isn't used by navigation or the saved-mob restore path.
function naturalSpawnFloor(x,z,band){
  const bx=Math.floor(x),bz=Math.floor(z),y=naturalMobSpawnY(bx,bz,profile,band);
  if(y===null||world.getEdit(bx,y-1,bz)||profile?.skyRuins?.column(bx,bz)?.some(([lo,hi])=>lo<=y-1&&hi>=y-1))return null;
  return y;
}
function wildlifeSpawnGround(x,z,nearY,species,preview=false){
  const y=naturalSpawnFloor(x,z,species===WILD_SPECIES[2]?160:96);
  if(y===null||nearY!==null&&Math.abs(y-nearY)>1.01)return null;
  return wildlifeGround(x,z,y,species,preview,true);
}
function nightSpawnGround(x,z,nearY,range){
  if(!world.loaded(x,z))return null;
  const y=naturalSpawnFloor(x,z,128);
  if(y===null||Math.abs(y+.001-nearY)>range+.01||waterAt(x,y+.35,z)||getBlock(Math.floor(x),y,Math.floor(z))?.type==="lava")return null;
  return mobGround(x,z,y,0);
}
function mobGround(x,z,nearY,range){
  if(!world.loaded(x,z))return null;
  const base=Math.floor(nearY+.002);
  for(let d=0;d<=range;d++)for(const step of d?[d,-d]:[0]){
    const y=base+step+.001;
    if(!playerCollides(x,y,z,MOB_HEIGHT)&&playerCollides(x,y-.055,z,.055))return y;
  }
  return null;
}
function brambleGround(x,z,nearY,nav){
  const bx=Math.floor(x),bz=Math.floor(z),y=naturalSpawnFloor(x,z,96);
  if(y===null||Math.abs(y-nearY)>4||!world.loaded(x,z)||waterAt(x,y+.35,z)||getBlock(bx,y,bz)?.type==="lava"||world.getEdit(bx,y-1,bz)||world.getEdit(bx,y,bz))return null;
  const kind=getBlock(bx,y-1,bz)?.type;
  if(!['grass','podzol','coarse_dirt','rooted_dirt','moss_block','mycelium'].includes(kind))return null;
  const p=dayClock.camp;
  if(p&&Math.hypot(x-p[0],z-p[2])<14&&Math.abs(y-p[1])<5)return null;
  return mobNavigation.canStand(x,y+.001,z,nav)?y+.001:null;
}
function actorLightSight(source,tx,ty,tz){
  return mobSight(source.x,source.y,source.z,tx,ty,tz,source.source,true);
}
function mobSight(x,y,z,tx,ty,tz,ignoreSource=null,forLighting=false,timberGeometry=false){
  const len=Math.hypot(tx-x,ty-y,tz-z);
  if(!forLighting&&len<32&&portalSeparates([x,y,z],[tx,ty,tz]))return false;
  const count=Math.ceil(len/.24);
  for(let i=1;i<count;i++){
    const f=i/count,px=x+(tx-x)*f,py=y+(ty-y)*f,pz=z+(tz-z)*f,bx=Math.floor(px),by=Math.floor(py),bz=Math.floor(pz);
    if(!forLighting&&!world.loaded(bx,bz))return false;
    if(ignoreSource?.x===bx&&ignoreSource.y===by&&ignoreSource.z===bz||timberGeometry&&timberAngles.has([bx,by,bz].join()))continue;
    const type=forLighting?world.getMeshType(bx,by,bz):getBlock(bx,by,bz)?.type;
    const material=BLOCK_BY_ID.get(type);
    if(!type||material?.plant||material?.fluid||forLighting&&(isLightEmitter(type)||isWindowItem(fixtureItem(type))))continue;
    const bounds=material?.partial?placedFurnitureBounds(bx,by,bz,type):null;
    if(!bounds||(px-bx>bounds[0]&&px-bx<bounds[3]&&py-by>bounds[1]&&py-by<bounds[4]&&pz-bz>bounds[2]&&pz-bz<bounds[5]))return false;
  }
  return true;
}
function torchWard(x,y,z){
  for(const t of [...nightHandSources,...rigLightSources()]){
    if(Math.hypot(t.x-x,t.y-(y+.55),t.z-z)<=4.65&&mobSight(t.x,t.y,t.z,x,y+.55,z))return true;
  }
  for(const t of world.lightsNear(chunkCoord(x),chunkCoord(z))){
    if(Math.hypot(t.x+.5-x,t.y+.5-y,t.z+.5-z)>4.65)continue;
    if(isLightEmitter(t.type)&&mobSight(t.x+.5,t.y+.52,t.z+.5,x,y+.55,z,t))return true;
  }
  return false;
}
let bowShotAt=-Infinity;
function bowPose(now){
  const drawing=weaponUse?.id==='bow';
  const draw=drawing?Math.min(1,(now-weaponUse.at)/(chargeTime('bow')*1000)):0;
  const release=Math.max(0,1-(now-bowShotAt)/320);
  return {draw,raise:drawing?Math.min(1,draw*4):release*release};
}
let crossbowShotAt=-Infinity;
function crossbowPose(now){
  const loading=weaponUse?.id==='crossbow';
  const ready=crossbowLoaded(selectedSlot);
  const age=(now-crossbowShotAt)/1000;
  const release=Math.max(0,1-age/.34);
  const draw=loading?Math.min(1,(now-weaponUse.at)/(1000*chargeTime('crossbow'))):0;
  const aim=ready?1:loading?draw*.8:release*release;
  return {aim,draw,kick:Math.sin(Math.PI*release)*release};
}
let weaponUse=null,meleeGuard=null,weaponLastShot=-Infinity,loadedCrossbows=new WeakSet(),creativeCrossbows=new Set(),remoteShots=[];
const peerShotAt=new Map();
const gearHud=document.createElement('div');
gearHud.style.cssText='position:fixed;left:50%;top:calc(50% + 27px);transform:translateX(-50%);z-index:4;color:#fff1bd;background:#1b2035df;padding:4px 10px;font:600 12px system-ui;pointer-events:none;border-radius:4px';
gearHud.hidden=true;document.body.append(gearHud);
const gearReady=()=>started&&playing&&!worldLoad&&!rigPick&&!debugFlight&&!isDead()&&!platformDemo?.pilot&&!liveWorldMenu()&&ui.pause.hidden;
function traversalReady(){
  return gearReady()&&!roomWorld&&!inRoomSave()&&!creativeFlying&&!player.gliding&&!pendingCoreWarp&&!personalWarpJob;
}
function traversalSolid(x,y,z){
  const b=getBlock(x,y,z);return solidBlock(b)?b:null;
}
function gripRay(origin,dir,limit){
  const b=castBlockRay(limit,origin,dir,traversalSolid);
  const m=b&&BLOCK_BY_ID.get(getBlock(b.x,b.y,b.z)?.type);
  return b&&m&&!m.partial&&!m.rock&&!linkedPortalRay(origin,dir,b.distance)?b:null;
}
function ropeBarrier(origin,dir,limit){
  const v=platformDemo;
  return limit>.005&&(linkedPortalRay(origin,dir,limit)||
    (v?.assembled?rayVehicle(v,origin,dir,limit,rayBounds):v&&platformRay(v,origin,dir,limit,rayBounds)));
}
function validHook(r,from,d,dist){
  const [x,y,z,type]=r.cell;
  if(!world.loaded(x,z)||traversalSolid(x,y,z)?.type!==type||dist>HOOK_RANGE+5)return false;
  const dir=d.map(n=>n/dist),limit=dist-.055;
  return !ropeBarrier(from,dir,limit)&&!castBlockRay(limit,from,dir,traversalSolid);
}
function startHook(){
  if(!traversalReady()||waterContact(player,waterAt).wet){
    showToast(portalThai()?'ใช้ตะขอได้ในโลกเล่นคนเดียวเมื่อไม่ได้บินหรือว่ายน้ำ':'Use the hook in a solo world when not flying or swimming.');
    return true;
  }
  if(traversal.rope)return true;
  const from=targetEye(),dir=cameraDirection(),hit=castBlockRay(HOOK_RANGE,from,dir,traversalSolid);
  const b=hit&&traversalSolid(hit.x,hit.y,hit.z),m=b&&BLOCK_BY_ID.get(b.type);
  if(!hit||!m||m.partial||m.rock||hit.distance<.72||ropeBarrier(from,dir,hit.distance)){
    showToast(portalThai()?'เล็งตะขอที่บล็อกตันในระยะ 24 บล็อก':'Aim at a solid block within 24 blocks.');return true;
  }
  const point=from.map((n,i)=>n+dir[i]*(hit.distance-.024));
  if(attachHook(traversal,player,point,[hit.x,hit.y,hit.z,b.type])){
    stopMining();actionDodge.cancel();playerStepRamp=null;
    foley.play('hit','iron',.45);
  }
  return true;
}
const gripHud=document.createElement('div'),gripLabel=document.createElement('span'),gripTrack=document.createElement('div'),gripFill=document.createElement('i');
gripHud.style.cssText='position:fixed;left:50%;top:calc(50% + 24px);transform:translateX(-50%);z-index:4;color:#edf6ff;background:#171c2bd9;padding:4px 8px;border-radius:4px;font:600 11px system-ui;pointer-events:none;text-align:center;min-width:90px';
gripTrack.style.cssText='height:3px;background:#546079;margin-top:3px;border-radius:2px;overflow:hidden';
gripFill.style.cssText='display:block;height:100%;transform-origin:left;background:#a5e2ff';
gripTrack.append(gripFill);gripHud.append(gripLabel,gripTrack);gripHud.hidden=true;document.body.append(gripHud);
function paintGripHud(){
  const {wall,rope,grip,spent}=traversal;
  const show=gearReady()&&hudVisible&&(wall||rope||grip<.999);
  if(gripHud.hidden===Boolean(show))gripHud.hidden=!show;
  if(!show)return;
  const th=portalThai(),label=wall?(th?'แรงเกาะ':'Grip'):rope?(th?'กำลังดึงเชือก':'Reeling'):spent?(th?'หมดแรงเกาะ':'Grip exhausted'):(th?'พักแรงเกาะ':'Recovering grip');
  if(gripLabel.textContent!==label)gripLabel.textContent=label;
  gripTrack.hidden=!!rope;
  gripFill.style.transform='scaleX('+Math.round(grip*100)/100+')';
  gripFill.style.background=grip<.28?'#f29b70':'#a5e2ff';
}
const hookVisual=makeVisualRope();
let hookBuffer=null,hookLocations=null;
const ropeSolid=(x,y,z)=>!!traversalSolid(x,y,z);
function drawHookRope(projection,view,ox,oz,firstPerson,dt){
  const r=traversal.rope;if(!r){hookVisual.clear();return;}
  const a=firstPerson?firstPersonEye():[player.x,player.y+1.09,player.z];
  const yaw=player.yaw,shift=firstPerson?.19:.29,f=firstPerson?.34:.10;
  a[0]+=Math.cos(yaw)*shift+Math.sin(yaw)*f;a[1]-=firstPerson?.24:0;a[2]+=Math.sin(yaw)*shift-Math.cos(yaw)*f;
  const mesh=hookVisual.advance(r,a,r.point,r.length,playing?dt:0,ropeSolid,ox,oz);
  hookBuffer??=gl.createBuffer();if(!hookBuffer)return;
  hookLocations??={position:gl.getAttribLocation(lineProgram,'aPosition'),projection:gl.getUniformLocation(lineProgram,'uProjection'),view:gl.getUniformLocation(lineProgram,'uView'),color:gl.getUniformLocation(lineProgram,'uOutlineColor'),alpha:gl.getUniformLocation(lineProgram,'uOutlineAlpha')};
  const u=hookLocations;
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,hookBuffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(u.position,3,gl.FLOAT,false,0,0);gl.enableVertexAttribArray(u.position);
  gl.uniformMatrix4fv(u.projection,false,projection);gl.uniformMatrix4fv(u.view,false,view);
  gl.uniform3f(u.color,.84,.59,.31);gl.uniform1f(u.alpha,1);
  gl.drawArrays(gl.LINE_STRIP,0,mesh.length/3);gl.disableVertexAttribArray(u.position);
}
const weaponHand=()=>launcher(workingItem())||workingItem()==='shield'?selectedSlot:workingOffhand()==='shield'?'offhand':null;
const gearItem=hand=>hand==='offhand'?workingOffhand():workingItem();
const chargeStillValid=()=>weaponUse&&gearReady()&&(weaponUse.guard?mode==='survival'&&weaponUse.hand===selectedSlot:weaponUse.hand===weaponHand())&&weaponUse.id===gearItem(weaponUse.hand)&&
  (mode!=='survival'||weaponUse.stack===heldStack(weaponUse.hand));
function cancelWeaponUse(){traversal.rope=null;weaponUse=meleeGuard=null;gearHud.hidden=true;}
function activeMeleeGuard(now=performance.now()){
  const g=meleeGuard;
  if(!g||mode!=='survival'||!gearReady()||selectedSlot!==g.hand||workingItem()!==g.id||heldStack(g.hand)!==g.stack||now-g.at>=MELEE_GUARD_MS){meleeGuard=null;return null;}
  return g;
}
function meleeWeaponBlocks(source,ranged=false){
  const now=performance.now(),g=activeMeleeGuard(now);
  if(!g||!meleeGuardHit(player,source,player.yaw,now-g.at))return false;
  // Consume only a successful block. The held-button token stays until release.
  meleeGuard=null;
  foley.play('hit','iron',.8);guardSpark();showToast(ranged?'Weapon deflected the projectile':'Weapon blocked the attack');return true;
}
function resetCombatGear(){bowShotAt=-Infinity;crossbowShotAt=-Infinity;cancelWeaponUse();weaponLastShot=-Infinity;loadedCrossbows=new WeakSet();creativeCrossbows.clear();peerShotAt.clear();projectiles.clear();remoteShots=[];}
function crossbowLoaded(hand){return mode==='creative'?creativeCrossbows.has(hand):!!heldStack(hand)&&loadedCrossbows.has(heldStack(hand));}
function setCrossbowLoaded(hand,loaded){
  const set=mode==='creative'?creativeCrossbows:loadedCrossbows,key=mode==='creative'?hand:heldStack(hand);
  if(key){if(loaded)set.add(key);else set.delete(key);}
  // Creative may use hotbar slot zero, which is a valid key.
  else if(mode==='creative'&&key===0){if(loaded)set.add(0);else set.delete(0);}
}
function ammoHand(item){if(survival.offhandId===item)return 'offhand';return survival.slots.findIndex(s=>s?.id===item);}
function startWeaponUse(preferGuard=false){
  if(!gearReady())return false;
  if(selectedVisual()===HOOK_ITEM)return startHook();
  if(weaponUse)return true;
  const selected=workingItem(),normalHand=weaponHand();
  const guard=mode==='survival'&&meleeGuardWeapon(selected)&&(selected==='trident'?preferGuard:normalHand===null||preferGuard);
  const hand=guard?selectedSlot:normalHand;if(hand===null)return false;
  const id=gearItem(hand);
  if((hand==='offhand'||guard)&&!player.sneaking){
    const hit=aimedBlock(),type=hit?.cell?.id??(hit&&getBlock(hit.x,hit.y,hit.z)?.type),station=stationItem(type);
    if(hit&&(isDoor(type)||hatchInfo(type)||vehicleCore(type)||isVehicleHome(type)||
      station==='chest'||station==='furnace'||station==='crafting_table'||station===STONECUTTER||isSign(station)||isRepairBench(station)||isBed(station)||placeableBlock(selectedVisual())))return false;
  }
  stopMining();
  if(guard){
    const g={id,hand,at:performance.now(),stack:heldStack(hand),guard:true};
    meleeGuard=weaponUse=g;return true;
  }
  meleeGuard=null;
  if(id==='crossbow'&&crossbowLoaded(hand)){if(fireWeapon(id,hand,chargeTime(id)))setCrossbowLoaded(hand,false);return true;}
  const ammo=rangedAmmo(id);
  if(id!=='shield'&&mode==='survival'&&ammo&&ammoHand(ammo)===-1){showToast('No arrows in your inventory');return true;}
  weaponUse={id,hand,at:performance.now(),stack:mode==='survival'?heldStack(hand):null};
  return true;
}
function finishWeaponUse(){
  if(!chargeStillValid()){cancelWeaponUse();return;}
  if(weaponUse.guard){weaponUse=null;return;}
  const {id,hand,at}=weaponUse,held=(performance.now()-at)/1000;
  cancelWeaponUse();
  if(id==='shield')return;
  if(id==='crossbow'){if(held>=chargeTime(id)){setCrossbowLoaded(hand,true);showToast('Crossbow loaded. Use again to fire.');}return;}
  fireWeapon(id,hand,held);
}
function gearHudFrame(){
  if(weaponUse&&!chargeStillValid())cancelWeaponUse();
  const hand=weaponHand(),guard=activeMeleeGuard();
  gearHud.hidden=!gearReady()||!hudVisible||(!guard&&(!weaponUse||weaponUse.guard)&&!(gearItem(hand)==='crossbow'&&crossbowLoaded(hand)));
  if(gearHud.hidden)return;
  const text=guard?'Weapon guard':!weaponUse||weaponUse.guard?'Crossbow ready':weaponUse.id==='shield'?'Blocking from the front':
    (weaponUse.id==='crossbow'?'Loading ':weaponUse.id==='trident'?'Charging ':'Drawing ')+
    Math.min(100,Math.round((performance.now()-weaponUse.at)/10/chargeTime(weaponUse.id)))+'%';
  if(gearHud.textContent!==text)gearHud.textContent=text;
}
function shieldBlocks(source,ranged=false){
  if(!source||weaponUse?.id!=='shield'||!chargeStillValid()||performance.now()-weaponUse.at<140||!facesSource(player,source,player.yaw))return false;
  wearHeldTool(weaponUse.hand,1);
  foley.play('hit','iron',.75);guardSpark();showToast(ranged?'Shield blocked the projectile':'Shield blocked the attack');return true;
}
const projectiles=makeProjectiles((origin,dir,d,shot)=>{
  const block=castBlockRay(d,origin,dir,(x,y,z)=>{const b=getBlock(x,y,z);return solidBlock(b)?b:null;}),v=platformDemo;
  const hull=v?.assembled?rayVehicle(v,origin,dir,block?.distance??d,rayBounds):null;
  const physical=hull??block,gate=linkedPortalRay(origin,dir,physical?.distance??physical?.t??d);
  const wall=gate?{distance:gate.distance,portal:true}:physical,range=wall?.distance??wall?.t??d;
  if(shot.hostile){
    // Friendly player shots retain the existing co-op behavior.
    let nearest=range,playerHit=null;
    const check=(p,peer)=>{
      if(portalSeparates(origin,[p.x,p.y+.85,p.z]))return;
      const t=rayProjectileBody(origin,dir,nearest,p,PLAYER_RADIUS,p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT);
      if(t!==null&&(!wall||t+.001<range)){nearest=t;playerHit={player:true,peer,distance:t};}
    };
    if(mode==='survival'&&!isDead()&&!debugFlight)check(player,null);
    if(roomWorld?.isHost&&mode==='survival')for(const [id,p] of roomWorld.avatars)if(performance.now()-p.at<1500)check(p,id);
    return playerHit??wall;
  }
  const base=mobs.target(origin,dir,range+.025,d),other=!roomWorld?anomalies.target(origin,dir,Math.min(range+.025,base?.t??Infinity),d):null;
  const hit=other??base;
  return hit&&(!wall||hit.t+.002<range)&&!portalSeparates(origin,[hit.mob.x,hit.mob.y+.85,hit.mob.z])?hit:wall;
},(s,hit)=>{
  if(hit.player){
    const len=Math.hypot(...s.v)||1,dx=-s.v[0]/len,dz=-s.v[2]/len;
    if(hit.peer)roomWorld?.hurtProjectile(hit.peer,[s.power,dx,dz]);
    else hurtSurvival(s.power,'projectile',{x:player.x+dx,y:player.y,z:player.z+dz});
    return;
  }
  if(!hit.mob){if(!s.owner&&Math.hypot(s.p[0]-player.x,s.p[2]-player.z)<28)foley.play('hit','stone',.45);return;}
  const result=hit.anomaly?anomalies.strike(hit.mob,s.power):mobs.strike(hit.mob,s.power,true);
  if(result==='cooldown')return;
  if(!s.owner&&mode==='survival')mastery.gainActivity('combat',4);
  if(result==='down'&&!hit.anomaly)finishHostile(hit.mob,true,!s.owner);
});
// Only world/host code may create a hostile shot; player weapon requests cannot set it.
function fireHostileProjectile(id,origin,dir,seconds){
  return (!roomWorld||roomWorld.isHost)&&projectiles.fire(id,origin,dir,seconds,null,true);
}
function runProjectileGuardTest(){
  const reply=text=>[{kind:'system',text}];
  if(new URLSearchParams(location.search).get('dev')!=='1'||roomWorld||mode!=='survival'||!started||isDead())return reply('Guard test is available in a solo Survival dev world only.');
  const savedWorld=world,x=player.x,y=player.y+1.20,z=player.z,yaw=player.yaw,fx=Math.sin(yaw),fz=-Math.cos(yaw);
  setTimeout(()=>{if(world===savedWorld&&started&&playing&&!roomWorld&&!isDead())
    fireHostileProjectile('bow',[x+fx*5,y,z+fz*5],[-fx,0,-fz],.78);},1000);
  return reply('Test arrow from the front in about one second.');
}
function fireWeapon(id,hand,seconds){
  const now=performance.now(),ammo=rangedAmmo(id),index=ammo&&mode==='survival'?ammoHand(ammo):null;
  if(!shotSpec(id,seconds)||now-weaponLastShot<(id==='trident'?880:300)||index===-1)return false;
  if(roomWorld&&!roomWorld.isHost&&mode!=='survival'){showToast('Try weapons in Survival multiplayer or solo Creative.');return false;}
  if(roomWorld&&!roomWorld.isHost&&pendingSurvivalEdit)return false;
  const stack=mode==='survival'?heldStack(hand):null,origin=targetEye(),dir=cameraDirection(),duration=Math.min(chargeTime(id),seconds);
  if(index!==null&&!(index==='offhand'?survival.spend(index):survival.consume(index)))return false;
  if(roomWorld&&!roomWorld.isHost){
    const n=++survivalEditSeq;
    roomWorld.setEquipment(selectedVisual(),offhandItem());
    if(!roomWorld.edit(['projectile',id,duration,[...origin,...dir]],n)){
      if(index!==null)gatherLoot({id:ammo,count:1},Math.floor(player.x),Math.floor(player.y),Math.floor(player.z),true);
      return false;
    }
    pendingSurvivalEdit={n,action:'projectile',item:ammo,weapon:id,hand,stack,reserved:index!==null};
  }else if(!projectiles.fire(id,origin,dir,duration)){
    if(index!==null)gatherLoot({id:ammo,count:1},Math.floor(player.x),Math.floor(player.y),Math.floor(player.z),true);
    return false;
  }else if(mode==='survival')wearHeldTool(hand,1);
  if(id==='bow')bowShotAt=now;
  if(id==='crossbow')crossbowShotAt=now;
  weaponLastShot=now;foley.play('swing','stone',.75);
  handSwingStart=worldTime;handAction='throw';throwPower=.72;offhandSwing=hand==='offhand';queuedSword=null;comboSword=null;
  roomWorld?.swing('place');return true;
}
function verifyProjectile(peer,v){
  const [,id,seconds,aim]=v;
  if(v.length!==4||!shotSpec(id,seconds)||seconds>chargeTime(id)+.001||
     !Array.isArray(aim)||aim.length!==6||!aim.every(Number.isFinite)||roomWorld.equipment.get(peer.id)?.[0]!==id||
     Math.hypot(aim[0]-peer.x,aim[2]-peer.z)>1.15||aim[1]-peer.y<.38||aim[1]-peer.y>2.32||
     Math.abs(Math.hypot(...aim.slice(3))-1)>.03)return null;
  const t=performance.now(),interval=id==='trident'?880:id==='crossbow'?1030:320;
  if(t-(peerShotAt.get(peer.id)??-Infinity)<interval)return null;
  if(!projectiles.fire(id,aim.slice(0,3),aim.slice(3),seconds,peer.id))return null;
  if(peerShotAt.size>=32&&!peerShotAt.has(peer.id))peerShotAt.delete(peerShotAt.keys().next().value);
  peerShotAt.set(peer.id,t);return {spent:true,wear:true};
}
const projectileIds=['bow','crossbow','trident'];
function arrowDistance(actor,shot){
  const [x,y,z]=shot.p;
  return Math.hypot(actor.x-x,Math.max(0,actor.y-y,y-actor.y-1.65),actor.z-z);
}
function canReachArrow(actor,shot){
  return arrowDistance(actor,shot)<1.25&&mobSight(actor.x,actor.y+.8,actor.z,...shot.p);
}
function collectArrows(){
  if(isDead()||debugFlight||!playing)return;
  const guest=roomWorld&&!roomWorld.isHost;
  const list=guest?remoteShots:projectiles.stuck;
  for(let i=list.length-1;i>=0;i--){
    const shot=list[i];
    if(!shot.key||shot.age<.35||!canReachArrow(player,shot))continue;
    if(guest){
      if(mode!=='survival'||pendingSurvivalEdit||!survival.slots.some(slot=>!slot||slot.id==='arrow'&&slot.count<stackLimit('arrow')))return;
      const n=++survivalEditSeq;
      if(roomWorld.edit(['collectArrow',shot.key],n))pendingSurvivalEdit={n,action:'collectArrow',origin:shot.p.map(Math.floor)};
      return;
    }
    if(mode==='survival'&&survival.addStack({id:'arrow',count:1}))return;
    list.splice(i,1);
    foley.play('pickup','arrow',.72);
  }
}
function packProjectiles(peer){
  const rows=projectiles.shots.map(s=>[projectileIds.indexOf(s.id),...s.p,...s.v].map(x=>Math.round(x*100)/100));
  const near=projectiles.stuck.slice().sort((a,b)=>arrowDistance(peer,a)-arrowDistance(peer,b));
  for(const s of near.slice(0,24-rows.length)){
    rows.push([projectileIds.indexOf(s.id),...s.p,...s.v,s.key,s.age].map(x=>Math.round(x*100)/100));
  }
  return rows;
}
function receiveProjectiles(rows){
  remoteShots=rows.filter(r=>Array.isArray(r)&&(r.length===7||r.length===9&&Number.isSafeInteger(r[7]))&&r.every(Number.isFinite)&&projectileIds[r[0]]&&
    Math.max(...r.slice(1,4).map(Math.abs))<1e6&&Math.hypot(...r.slice(4,7))<100)
    .map(([type,x,y,z,vx,vy,vz,key,age])=>({id:projectileIds[type],key,age,p:[x,y,z],v:[vx,vy,vz]}));
}
function drawCombatShots(projection,view,ox,oz,lighting,equipmentLighting){
  const shots=roomWorld&&!roomWorld.isHost?remoteShots:projectiles.shots.concat(projectiles.stuck);
  if(!shots.length)return;
  const points=[];
  for(const s of shots){
    if(s.id!=='trident'){
      const pose=arrowPose(s,ox,oz);
      heldRenderer.draw('arrow',projection,view,pose,atlasTexture,lighting,equipmentLighting(pose));
      continue;
    }
    const [x,y,z]=[s.p[0]-ox,s.p[1],s.p[2]-oz],len=Math.hypot(...s.v)||1;
    const [dx,dy,dz]=s.v.map(v=>v/len),l=.85;
    const w=.12;
    const side=Math.hypot(dx,dz),nx=side?-dz/side*w:w,nz=side?dx/side*w:0;
    if(s.key){
      const tail=[x-dx*l,y-dy*l,z-dz*l];
      for(const sign of [-1,1])points.push(...tail,tail[0]+dx*.12+sign*nx*2,tail[1]+dy*.12,tail[2]+dz*.12+sign*nz*2);
    }
    points.push(x,y,z,x-dx*l,y-dy*l,z-dz*l,x+nx-dx*.18,y-dy*.18,z+nz-dz*.18,x-nx-dx*.18,y-dy*.18,z-nz-dz*.18);
  }
  if(!points.length)return;
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,outlineBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);
  const a=gl.getAttribLocation(lineProgram,'aPosition');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),.89,.93,.73);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),1);gl.drawArrays(gl.LINES,0,points.length/3);
}


let chainCount=0,chainUntil=0;
function finishHostile(mob,drop=true,credit=drop){
  if(mobAppearances.has(mob.day?'brambleback':'stillwatch')){
    if(artCorpses.length>=6)artCorpses.shift();
    artCorpses.push({...mob,navVisualY:0,until:performance.now()+570,death:0});
  }else drawGloam?.fade?.(mob);
  if(drop){drops.spawn({id:mob.day?'wildberry':'coal',count:1},{x:mob.x,y:mob.y+.5,z:mob.z,vy:2,delay:.2});saveDrops();}
  if(mode==='survival'&&credit){
    mastery.gainActivity('combat',18*(skill('veteran')?1.3:1));
    if(skill('blood')&&vitals.heal(2))paintLife();
    if(skill('chain')){chainCount=Math.min(3,(worldTime<chainUntil?chainCount:0)+1);chainUntil=worldTime+12;}
  }
  showToast(mob.day?DAY_MOB_NAME+' defeated.':NIGHT_MOB_NAME+' sinks into the ground.');
}
function meleePower(held,local=true){
  const sword=swordPower(held),power=meleeStats(held,local?player.velocityY:0,local?Math.max(Math.hypot(player.velocityX,player.velocityZ),driverAboard()?Math.abs(platformDemo?.speed??0):0):0)||(sword?sword+Number(local&&skill('edge')):(held==='iron_pickaxe'?5:held==='stone_pickaxe'?4:held==='wooden_pickaxe'?3:held==='iron_axe'?7:held==='stone_axe'?6:held==='wooden_axe'?4:2));
  return local?power*(1+skillBonus('strike'))*(skill('chain')&&worldTime<chainUntil?1+.12*chainCount:1):power;
}
function strikeMob(mob){
  if(portalSeparates(targetEye(),[mob.x,mob.y+(mob.day?.8:1.1),mob.z]))return;
  const held=workingItem(),sword=swordPower(held);
  if(roomWorld&&!roomWorld.isHost){
    if(pendingSurvivalEdit)return;
    const n=++survivalEditSeq,aim=[...targetEye(),...cameraDirection()];
    if(roomWorld.edit(['mobHit',mob.id,held,aim],n))pendingSurvivalEdit={n,action:'mobHit',item:held,hand:selectedSlot,stack:heldStack(selectedSlot),origin:[Math.floor(mob.x),Math.floor(mob.y),Math.floor(mob.z)]};
    return;
  }
  let power=meleePower(held);
  const crit=Math.random()<((skill('crit')?.15:0)+skillBonus('precision'));
  if(crit)power*=1.5;
  const isAnomaly=Boolean(mob.key&&Object.hasOwn(ANOMALY_FIELDS,mob.key));
  if(isAnomaly&&!mob.hp)return;
  const outcome=isAnomaly?anomalies.strike(mob,power):mobs.strike(mob,power);
  if(outcome==='cooldown')return;
  if(mode==='survival')mastery.gainActivity('combat',4*(skill('veteran')?1.3:1));
  if(toolLife(held)&&!avoidWear('battle_wear'))wearHeldTool(selectedSlot,1);
  foley.play('hit','stone',crit?1:.75);
  pixelSpark({x:mob.x,y:mob.y+(mob.day?.75:1),z:mob.z},crit?1.6:.85,'hit');
  if(outcome==='down'&&isAnomaly){mastery.gainActivity('combat',14);showToast(ANOMALY_FIELDS[mob.key].name+' quieted.');}
  else if(outcome==='down')finishHostile(mob);
  if(!isAnomaly&&sword&&skill('cleave')){
    const [dx,,dz]=cameraDirection(),reach=3.5;
    for(const other of mobs.mobs.filter(m=>{
      const x=m.x-player.x,z=m.z-player.z,d=Math.hypot(x,z);
      return m!==mob&&d<=reach&&Math.abs(m.y-player.y)<1.6&&x*dx+z*dz>=d*.10&&mobSight(player.x,player.y+1.36,player.z,m.x,m.y+.95,m.z);
    }).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z)).slice(0,2)){
      if(mobs.strike(other,power*.45,true)==='down')finishHostile(other);
    }
  }
}

function anomalyTerrainBlocked(x,y,z,r,h,swimming=false,checkRig=true){
 const eps=.001;
 if(y< WORLD_FLOOR||y+h>WORLD_CEILING)return true;
 const bounds=[x-r,y,z-r,x+r,y+h,z+r];
 const v=platformDemo;
 if(checkRig&&v?.assembled&&vehicleCollides(v,bounds))return true;
 for(let i=Math.floor(x-r+eps);i<=Math.floor(x+r-eps);i++)for(let k=Math.floor(z-r+eps);k<=Math.floor(z+r-eps);k++){
  if(!world.loaded(i,k))return true;
  for(let j=Math.floor(y+eps);j<=Math.floor(y+h-eps);j++){
   const block=getBlock(i,j,k),id=block?.type;
   if(!swimming&&(id==='water'||id==='lava'||id==='sea_kelp'))return true;
   if(!solidBlock(block))continue;
   if(!BLOCK_BY_ID.get(id)?.partial)return true;
   const q=placedFurnitureBounds(i,j,k,id);
   if(!q||x+r>i+q[0]&&x-r<i+q[3]&&y+h>j+q[1]+eps&&y<j+q[4]-eps&&z+r>k+q[2]&&z-r<k+q[5])return true;
  }
 }
 return false;
}
const anomalyFits=(x,y,z,r,h)=>!anomalyTerrainBlocked(x,y,z,r,h);
const anomalySupport=(x,y,z,r)=>world.loaded(x,z)&&anomalyTerrainBlocked(x,y-.07,z,Math.min(.32,r),.06,true,false);
const anomalyCeiling=(x,y,z,r,h)=>world.loaded(x,z)&&anomalyTerrainBlocked(x,y+h+.005,z,Math.min(.3,r),.11,true,false);
function anomalyWaterFits(x,y,z,r,h){
 if(anomalyTerrainBlocked(x,y-h*.5,z,r,h,true))return false;
 const d=r*.8,e=h*.47;
 return exteriorSwimWater(x,y+e,z)&&exteriorSwimWater(x,y-e,z)&&
  exteriorSwimWater(x+d,y,z)&&exteriorSwimWater(x-d,y,z)&&exteriorSwimWater(x,y,z+d)&&exteriorSwimWater(x,y,z-d);
}
function findAnomalyStand(x,z,near,s,search=5,preferCeiling=false){
 const bx=Math.floor(x)+.5,bz=Math.floor(z)+.5,y0=Math.floor(near);
 if(!world.loaded(bx,bz))return null;
 for(let d=0;d<=search;d++)for(const k of d?[d,-d]:[0]){
  const y=y0+k+.005;
  if(!anomalyFits(bx,y,bz,s.r,s.h))continue;
  if(anomalySupport(bx,y,bz,s.r)){
   if(preferCeiling)for(let above=0;above<=3;above++){
    const low=Math.ceil(y+s.h)+above-s.h-.045;
    if(low>y+.42&&anomalyFits(bx,low,bz,s.r,s.h)&&anomalyCeiling(bx,low,bz,s.r,s.h))return [bx,low,bz];
   }
   return [bx,y,bz];
  }
 }
 return null;
}
function nearAnomalyCeiling(m){
 const s=ANOMALY_FIELDS[m.key];
 m.yaw=Math.atan2(player.x-m.x,m.z-player.z);
 if(m.key==='stairback')m.yaw=stairYaw(m.yaw);
 if(m.key==='skull-skitter'&&anomalyCeiling(m.x,m.y,m.z,s.r,s.h)){
   m.clinging=true;m.state='cling';
 }
 return m;
}
function anomalyAllowed(m){
 if(m.key==='drowned-bell')return true;
 if(!gameOptions.values.nightCreatures)return false;
 if(m.key==='peekstone')return inAnomalyCave(m);
 if(['stray-kite','lantern-hart','stairback'].includes(m.key))return true;
 if(['ticktap','false-door','cairn-hound'].includes(m.key))return true;
 return groundHeight(Math.floor(m.x),Math.floor(m.z))>m.y+3||nightAt(dayClock.seconds);
}

function anomalySnow(x,y,z){
 const info=biomeAt(Math.floor(x),Math.floor(z),profile,y);
 const key=typeof info==='string'?info:info?.id??info?.name??'';
 const floor=getBlock(Math.floor(x),Math.floor(y-.03),Math.floor(z))?.type??'';
 return /snow|frozen|ice_spike|frostwood|jagged_peaks|grove/i.test(key)||/snow_block|packed_ice/.test(floor);
}
function anomalyRuin(x,z,pad=36){
 return (profile?.skyRuins?.area?.(Math.floor(x-pad),Math.floor(z-pad),pad*2+1)??[])
  .some(s=>s.kind==='tower'&&Math.abs(x-s.x)<s.rx+pad&&Math.abs(z-s.z)<s.rz+pad);
}
function anomalyRock(x,y,z){
 const floor=getBlock(Math.floor(x),Math.floor(y-.03),Math.floor(z))?.type??'';
 return /stone|slate|shale|granite|calcite|gravel|basalt/.test(floor);
}

const isAirAnomaly=key=>key==='stray-kite';
const caveOpaque=id=>!!id&&!BLOCK_BY_ID.get(id)?.plant&&!BLOCK_BY_ID.get(id)?.partial&&!BLOCK_BY_ID.get(id)?.cutout&&!BLOCK_BY_ID.get(id)?.fluid;
function inAnomalyCave({x,y,z}){
 const ix=Math.floor(x),iz=Math.floor(z);
 return world.loaded(ix,iz)&&groundHeight(ix,iz)>y+4&&world.roofY(ix,iz,caveOpaque)>y+4;
}
function inAnomalyForest(x,y,z){
 const b=biomeAt(Math.floor(x),Math.floor(z),profile,y);
 return /forest|taiga|wood|grove|jungle|orchard/i.test(typeof b==='string'?b:b?.id??b?.name??'');
}
const anomalyGround=(key,x,z,y,range=3)=>findAnomalyStand(x,z,y,ANOMALY_FIELDS[key],range);
function hartHollow(m){
 const p=player;
 let best=null,rank=Infinity;
 for(let i=0;i<24;i++){
  const a=i%12*Math.PI/6,d=i<12?6:9,x=Math.floor(m.x+Math.cos(a)*d),z=Math.floor(m.z+Math.sin(a)*d);
  const v=anomalyGround(m.key,x,z,m.y);if(!v)continue;
  const [aX,aY,aZ]=v,roofY=world.roofY(x,z,id=>/leav|log|stone|rock/.test(id??''));
  if(roofY<aY+2.2||roofY>aY+9||!mobSight(m.x,m.y+1,m.z,aX,aY+1,aZ))continue;
  const back=Math.max(0,3-Math.hypot(aX-p.x,aZ-p.z))*8;
  const score=d+back+Math.abs(aY-m.y)*1.7;
  if(score<rank){rank=score;best={x:aX,y:aY,z:aZ};}
 }
 return best;
}
const peekLightCache=new WeakMap();
function peekLight(m){
 const old=peekLightCache.get(m);if(old&&m.age<old.until)return old.point;
 let choice=null,distance=Infinity;
 for(const site of world.lightsNear(chunkCoord(m.x),chunkCoord(m.z))){
  if(!isLightEmitter(site.type)||site.type==='lava'||site.type==='magma_block')continue;
  const d=Math.hypot(site.x+.5-m.x,site.y+.5-m.y,site.z+.5-m.z);
  if(d>13||d>=distance||!mobSight(m.x,m.y+.53,m.z,site.x+.5,site.y+.56,site.z+.5,site))continue;
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1]]){
   const p=anomalyGround(m.key,site.x+a,site.z+b,m.y,2);
   if(!p||!inAnomalyCave({x:p[0],y:p[1],z:p[2]}))continue;
   distance=d;choice={x:p[0],y:p[1],z:p[2]};break;
  }
 }
 peekLightCache.set(m,{until:m.age+.64,point:choice});return choice;
}
function watchingPeek(m){
 const eye=targetEye(),[ax,ay,az]=cameraDirection(),x=m.x-eye[0],y=m.y+.40-eye[1],z=m.z-eye[2];
 const d=Math.hypot(x,y,z);
 return d<.30||d<18&&(ax*x+ay*y+az*z)>d*.80&&mobSight(...eye,m.x,m.y+.4,m.z);
}
function anomalyAirFits(x,y,z,r,h){return !anomalyTerrainBlocked(x,y-h/2,z,r,h)&&!ambientWaterAt(x,y,z);}
function anomalyAirship(){
 const v=platformDemo;
 if(!v?.assembled||v.kind==='wheels'||v.marine||!helmPowered(v)||(!v.pilot&&!rigOnDeck(v,player)))return null;
 if(v.y<groundHeight(Math.floor(v.x),Math.floor(v.z))+6)return null;
 const [l,,b,r,t,f]=v.extent;
 for(const [side,above,back] of [[0,.65,6],[-2.5,1.3,8],[2.5,1.3,8],[0,2.8,11]]){
  const [x,y,z]=vehicleOrigin(v,(l+r)/2+side,t+above,Math.max(b,f)+back);
  if(anomalyAirFits(x,y,z,1.4,1.25))return {x,y,z,yaw:v.yaw,speed:Math.abs(v.speed??0)};
 }
 return null;
}
function stairWorldTreads(m){return stairbackTreads(m).map(box=>stairWorldBounds(m,box));}
function stairTopRider(m){
 if(!player.grounded||debugFlight||platformDemo?.pilot)return false;
 const treads=stairWorldTreads(m);return treads.length&&stairFeetHit(player,treads.at(-1));
}
function playerOnStair(){
 if(!player.grounded||debugFlight||platformDemo?.pilot)return null;
 return anomalies.mobs.find(m=>m.key==='stairback'&&Math.hypot(player.x-m.x,player.z-m.z)<2.2&&stairWorldTreads(m).some(box=>stairFeetHit(player,box)))??null;
}
function stairRiderSnapshot(){
 const m=playerOnStair();
 return m?{m,x:m.x,y:m.y,z:m.z,lift:m.stairLift??0}:null;
}
function carryStairRider(before){
 if(!before||!anomalies.mobs.includes(before.m))return;
 const m=before.m,dx=m.x-before.x,dy=m.y-before.y+(m.stairLift??0)-before.lift,dz=m.z-before.z;
 if(Math.hypot(dx,dy,dz)<.000001)return;
 const shape=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
 for(const f of [.5,1]){
   if(playerCollides(player.x+dx*f,player.y+dy*f,player.z+dz*f,shape,m)){
     Object.assign(m,{x:before.x,y:before.y,z:before.z,stairLift:before.lift});return;
   }
 }
 player.x+=dx;player.y+=dy;player.z+=dz;
}

function anomalyCandidates(x,y,z,wet,airship){
 if(wet)return ['drowned-bell'];
 if(!gameOptions.values.nightCreatures)return [];
 if(airship)return ['stray-kite'];
 const underground=groundHeight(Math.floor(x),Math.floor(z))>y+5,out=[];
 if(anomalySnow(x,y,z))out.push('ticktap');
 if(!underground&&anomalyRuin(x,z))out.push('false-door','stairback');
 if(!underground&&inAnomalyForest(x,y,z))out.push('lantern-hart');
 if(underground)out.push('peekstone');
 if(!underground&&(anomalyRock(x,y,z)||anomalyRuin(x,z,18)))out.push('cairn-hound');
 if(underground||nightAt(dayClock.seconds))out.push('skull-skitter','missing-frame');
 if(out.length>1){const pivot=Math.floor(Math.random()*out.length);out.push(...out.splice(0,pivot));}
 return out;
}
function anomalyPull(m,strength){
 if(mode!=='survival'||!player.grounded||actionDodge.invulnerable||rigOnDeck(platformDemo,player)||platformDemo?.pilot)return;
 const dx=m.x-player.x,dz=m.z-player.z,d=Math.hypot(dx,dz);if(d<.9||d>4.5)return;
 const px=dx/d,pz=dz/d;if(playerCollides(player.x+px*.16,player.y,player.z+pz*.16))return;
 const oldX=player.impulseX??0,oldZ=player.impulseZ??0,toward=oldX*px+oldZ*pz;
 const amount=Math.max(0,Math.min(.48,1.25-toward,Number(strength)||0));
 if(amount)applyPlayerImpulse(player,px*amount,0,pz*amount);
}
function anomalySpawnNear(key,rng){
 if(isAirAnomaly(key)){
   const a=anomalyAirship();if(!a)return null;
   for(const off of [4,6,-4,-6,0]){const x=a.x+Math.cos(a.yaw)*off,y=a.y+2.4,z=a.z+Math.sin(a.yaw)*off;if(anomalyAirFits(x,y,z,1.4,1.25))return [x,y,z];}
   return null;
 }
 const s=ANOMALY_FIELDS[key],p=player,eye=targetEye(),facing=cameraDirection();
 for(let i=0;i<12;i++){
  const a=rng()*Math.PI*2,d=14+16*rng(),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
  if(!world.loaded(x,z)||Math.cos(a)*facing[0]+Math.sin(a)*facing[2]>.55)continue;
  if(key==='drowned-bell'){
   for(const y of [p.y-2,p.y-5,p.y+1,p.y-8]){
    if(anomalyWaterFits(x,y,z,s.r,s.h)&&exteriorSwimWater(x,y+6,z))return [x,y,z];
   }
   continue;
  }
  const p0=findAnomalyStand(x,z,p.y,s,5,key==='skull-skitter');
  if(!p0||!anomalyAllowed({key,x:p0[0],y:p0[1],z:p0[2]})||s.hp>0&&torchWard(...p0))continue;
  const base=groundHeight(Math.floor(x),Math.floor(z));
  if(p0[1]>base+(key==='false-door'?6:2)||p0[1]<WORLD_FLOOR+4)continue;
  if(['false-door','stairback'].includes(key)&&!anomalyRuin(x,z,7))continue;
  if(key==='lantern-hart'&&!inAnomalyForest(x,p0[1],z))continue;
  if(key==='cairn-hound'&&!anomalyRock(x,p0[1],z))continue;
  if(key==='ticktap'&&!anomalySnow(x,p0[1],z))continue;
  if(key==='missing-frame'&&p0[1]>base-3&&groundHeight(Math.floor(p.x),Math.floor(p.z))>p.y+6)continue;
  if(mobSight(...eye,p0[0],p0[1]+s.h*.65,p0[2])&&d<17)continue;
  return p0;
 }
 return null;
}
function anomalyCue(m,event){
 const dist=Math.hypot(m.x-player.x,m.y-player.y,m.z-player.z);
 if(dist>31)return;
 if(m.key==='ticktap'&&event==='mimic'){
   const pan=Math.max(-.85,Math.min(.85,((m.x-player.x)*Math.cos(player.yaw)+(m.z-player.z)*Math.sin(player.yaw))/Math.max(4,dist)));
   foley.play('step',getBlock(Math.floor(player.x),Math.floor(player.y-.08),Math.floor(player.z))?.type??'snow_block',.72*(1-dist/26),pan);
   return;
 }
 if(m.key==='lantern-hart'&&event==='hollow'&&dist<15)showToast('Lantern Hart found sheltered ground.');
 const sound=['lantern-hart','peekstone','stray-kite','stairback'].includes(m.key)?'mob_'+m.key.replaceAll('-','_'):m.key==='false-door'?'mob_false_door':m.key==='cairn-hound'?'mob_cairn_hound':m.key==='drowned-bell'?(event==='ring'?'mob_drowned_bell':'swim'):
   m.key==='missing-frame'?'mob_missing_frame':event==='warn'?'mob_skull_skitter':event==='land'?'land':'hit';
 const k=event==='ring'?.8:event==='warn'||event==='echo'?.64:.41;
 foley.play(sound,m.key==='drowned-bell'?'water':'stone',k*(1-dist/38));
}
function anomalySonar(m){
 if(anomalies.rings.some(r=>anomalies.clock()-r.start<2.3))return;
 const origin=[m.x,m.y,m.z],points=[];
 for(let i=0;i<40;i++){
  const a=i*Math.PI*2/40,e=[-.30,-.12,0,.12,.30][i%5],scale=Math.sqrt(1-e*e);
  const dir=[Math.sin(a)*scale,e,Math.cos(a)*scale];
  const hit=castBlockRay(17,origin,dir,(x,y,z)=>{const b=getBlock(x,y,z);return world.loaded(x,z)&&solidBlock(b)?b:null;});
  if(hit?.distance>=.75)points.push([...origin.map((v,j)=>v+dir[j]*(hit.distance-.035)),hit.distance]);
 }
 anomalies.ring(m,points);
}
function stepLocalAnomalies(dt){
 if(roomWorld||debugFlight||isDead()||(!gameOptions.values.nightCreatures&&mode==='survival'&&!anomalies.mobs.length&&!waterAt(player.x,player.y+.7,player.z)&&!platformDemo?.marine))return;
 const x=player.x,y=player.y,z=player.z,v=platformDemo;
 const sub=v?.marine&&v.assembled&&(v.pilot||rigOnDeck(v,player))&&exteriorSwimWater(v.x,v.y-.7,v.z);
 const sonarTarget=waterAt(x,y+.9,z)||sub?player:null;
 const airship=anomalyAirship(),rider=stairRiderSnapshot();
 const before=portalIndex.size?anomalies.mobs.map(m=>[m,m.x,m.y,m.z]):null;
 anomalies.step(dt,{player,sonarTarget,natural:mode==='survival',land:!sonarTarget&&gameOptions.values.nightCreatures&&(nightAt(dayClock.seconds)||groundHeight(Math.floor(x),Math.floor(z))>y+5),
   candidates:()=>anomalyCandidates(x,y,z,sonarTarget,airship),
   enabled:key=>anomalyArt.has(key)&&(key==='peekstone'?inAnomalyCave(player):anomalyAllowed({key,x,y,z})),allowed:anomalyAllowed,
   keep:m=>world.loaded(m.x,m.z),fits:anomalyFits,support:anomalySupport,ceiling:anomalyCeiling,waterFits:anomalyWaterFits,
   sight:mobSight,hit:(m,damage)=>{if(mode==='survival')hurtSurvival(damage,'anomaly',m);},
   airship,airFits:anomalyAirFits,watching:watchingPeek,findPeekLight:peekLight,inCave:inAnomalyCave,findHartHollow:hartHollow,ridingStairTop:stairTopRider,
   cue:anomalyCue,ring:anomalySonar,pull:anomalyPull,findSpawn:anomalySpawnNear,onSpawn:nearAnomalyCeiling});
 if(before)for(const [m,x,y,z] of before){
   const h=Math.min(.65,(ANOMALY_FIELDS[m.key]?.h??1)*.5);
   if((m.x!==x||m.z!==z)&&portalSeparates([x,y+h,z],[m.x,m.y+h,m.z]))
     Object.assign(m,{x,y,z});
 }
 carryStairRider(rider);
}
function runAnomalyCommand(line){
 const reply=(text,kind='system')=>[{kind,text}];
 if(!started||roomWorld||isDead())return reply('Anomaly encounters are available in offline worlds.','error');
 const [,a='',b='']=line.trim().toLowerCase().split(/\s+/);
 if(a==='clear'&&b===''){anomalies.reset();return reply('Anomaly encounters cleared for this world.');}
 const key=a==='spawn'?b:a,s=Object.hasOwn(ANOMALY_FIELDS,key)?ANOMALY_FIELDS[key]:null;
 if(!s)return reply('Use /anomaly spawn <name>: '+ANOMALY_KEYS.join(', ')+'. To remove them: /anomaly clear');
 if(!anomalyArt.has(key)){if(!mobArtLoads.has(key))void refreshMobArt();return reply('Model still loading. Try again in a moment.','error');}
 const d=cameraDirection(),angle=Math.atan2(d[0],-d[2]);
 let pos=isAirAnomaly(key)?anomalySpawnNear(key,Math.random):null;
 if(isAirAnomaly(key)&&!pos)return reply('Pilot a flying vehicle with enough clear air behind it first.','error');
 for(const off of [0,.4,-.4,.8,-.8,1.6,-1.6,Math.PI])for(const dist of [4.8,6.5,8]){
   if(pos)break;
   const x=player.x+Math.sin(angle+off)*dist,z=player.z-Math.cos(angle+off)*dist;
   if(key!=='drowned-bell'){
     pos=findAnomalyStand(x,z,player.y,s,5,key==='skull-skitter');
     continue;
   }
   for(const drop of [0,-2,-4,-7,-10,-14,-21]){const y=player.y+drop;if(anomalyWaterFits(x,y,z,s.r,s.h)){pos=[x,y,z];break;}}
 }
 if(!pos)return reply(key==='drowned-bell'?'Find a deep body of water and look toward it first.':'No open ground near you with sufficient headroom.','error');
 const mob=anomalies.spawn(key,pos,true);
 if(!mob)return reply('Anomaly limit reached. Use /anomaly clear first.','error');
 nearAnomalyCeiling(mob);
 return reply(s.name+' appeared nearby.');
}
function drawAnomalySignals(projection,view,ox,oz,eye){
 if(!anomalies.rings.length)return;
 const points=[],clock=anomalies.clock();
 for(const r of anomalies.rings){
  if(Math.hypot(r.x-eye[0],r.y-eye[1],r.z-eye[2])>48)continue;
  const t=clock-r.start,radius=t*9;
  const x=r.x-ox,z=r.z-oz;
  if(radius<18)for(let i=0;i<40;i+=2){
    const a=i*Math.PI*2/40,b=(i+1)*Math.PI*2/40;
    points.push(x+Math.sin(a)*radius,r.y,z+Math.cos(a)*radius,x+Math.sin(b)*radius,r.y,z+Math.cos(b)*radius);
  }
  for(const [px,py,pz,d] of r.points){
   const since=t-d/9;if(since<0||since>1.25)continue;
   const s=.06+.11*(1-since/1.25),x0=px-ox,z0=pz-oz;
   points.push(x0-s,py,z0,x0+s,py,z0,x0,py-s,z0,x0,py+s,z0,x0,py,z0-s,x0,py,z0+s);
  }
 }
 if(!points.length)return;
 gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,outlineBuffer);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.DYNAMIC_DRAW);
 const loc=gl.getAttribLocation(lineProgram,'aPosition');
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,0,0);
 gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
 gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
 gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),.31,.81,.79);
 gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),.55);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.drawArrays(gl.LINES,0,points.length/3);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.disableVertexAttribArray(loc);
}

let drawCavePhenomena=null,drawWallWatcher=null,nextHauntCheck=0,underHauntRoof=false;
const wallWatcher=createWatcher({
  findFace(origin,direction,random){
    const yaw=Math.atan2(direction[0],-direction[2]);
    for(let i=0;i<12;i++){
      const angle=yaw+(i%2?1:-1)*(.43+random()*.49);
      const pitch=-.13+random()*.3;
      const ray=[Math.sin(angle)*Math.cos(pitch),Math.sin(pitch),-Math.cos(angle)*Math.cos(pitch)];
      const hit=castBlockRay(14,origin,ray);
      if(!hit?.previous||hit.distance<3.7)continue;
      const block=getBlock(hit.x,hit.y,hit.z),mat=BLOCK_BY_ID.get(block?.type);
      if(!solidBlock(block)||mat?.partial||mat?.cutout||liminalLight(block?.type))continue;
      const normal=[hit.previous.x-hit.x,0,hit.previous.z-hit.z];
      if(hit.previous.y!==hit.y||Math.abs(normal[0])+Math.abs(normal[2])!==1)continue;
      const pos=[hit.x+.5+normal[0]*.503,hit.y+.33+random()*.35,hit.z+.5+normal[2]*.503];
      if(mobSight(...origin,...pos))return {pos,normal,cell:[hit.x,hit.y,hit.z]};
    }
    return null;
  },
  visible:(origin,eye)=>mobSight(...origin,...eye.pos)
});
function stepWallWatcher(dt){
  if(!drawWallWatcher||!gameOptions.values.nightCreatures||!playing||debugFlight||shadeExposure.hidden){if(wallWatcher.eye)wallWatcher.step(dt,false);return;}
  if(worldTime>=nextHauntCheck){
    nextHauntCheck=worldTime+.6;
    const x=Math.floor(player.x),z=Math.floor(player.z);
    underHauntRoof=(profile.city||terrainHeight(x,z,profile)>player.y+4)&&world.roofY(x,z,id=>!!id&&!BLOCK_BY_ID.get(id)?.plant&&!BLOCK_BY_ID.get(id)?.partial&&!BLOCK_BY_ID.get(id)?.cutout&&!BLOCK_BY_ID.get(id)?.fluid)>player.y+4;
  }
  if(wallWatcher.eye&&!solidBlock(getBlock(...wallWatcher.eye.cell)))wallWatcher.reset();
  wallWatcher.step(dt,(underHauntRoof||nightAt(dayClock.seconds))&&!waterAt(player.x,player.y+.8,player.z),targetEye(),cameraDirection());
}
let wildId=0;
const wildIds=new WeakMap();
function wildNetId(m){if(!wildIds.has(m))wildIds.set(m,++wildId);return wildIds.get(m);}
const wildFields=['kind','x','y','z','yaw','age','walk','pace','variation','navVisualY','fear','curious'];
function packRoomWildlife(){
  return wildlife.mobs.slice(0,Math.max(21,(roomWorld?.capacity??4)*WILD_PER_PLAYER)).map(m=>[wildNetId(m),...wildFields.map(k=>Number.isFinite(m[k])?Math.round(m[k]*1000)/1000:0)]);
}
function updateRoomWildlife(rows){
  if(!roomWorld||roomWorld.isHost)return;
  const old=new Map(wildlife.mobs.map(m=>[m.netId,m])),seen=new Set(),next=[];
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==wildFields.length+1||!row.every(Number.isFinite))continue;
    const [id,kind,x,y,z,yaw,age,walk,pace,variation,navVisualY,fear,curious]=row;
    if(!Number.isSafeInteger(id)||id<=0||seen.has(id)||!Number.isInteger(kind)||!WILD_SPECIES[kind]||
      Math.abs(x)>1e6||Math.abs(z)>1e6||!validMobHeight(y)||variation<0||variation>1)continue;
    seen.add(id);
    const m=old.get(id)??{netId:id,kind,x,y,z,base:y,yaw,age,walk,pace,variation,navVisualY};
    Object.assign(m,{net:[x,y,z,yaw,age,walk,navVisualY],pace,base:y,navVisualY,fear,curious});next.push(m);
  }
  wildlife.mobs.splice(0,wildlife.mobs.length,...next);
}
function blendRoomWildlife(dt){
  const a=1-Math.exp(-14*dt);
  for(const m of wildlife.mobs){
    if(!m.net)continue;
    const [x,y,z,yaw,age,walk]=m.net;
    const f=Math.hypot(x-m.x,y-m.y,z-m.z)>6?1:a;
    m.x+=(x-m.x)*f;m.y+=(y-m.y)*f;m.z+=(z-m.z)*f;
    m.yaw+=Math.atan2(Math.sin(yaw-m.yaw),Math.cos(yaw-m.yaw))*f;
    m.age+=(age-m.age)*a;m.walk+=(walk-m.walk)*a;
  }
}
let nextCreatureCall=0;
function ambientCreatureCall(dt){
  nextCreatureCall-=dt;
  if(nextCreatureCall>0)return;
  nextCreatureCall=9+Math.random()*10;
  const choices=[];
  function nearby(kind,x,y,z,range){
    const distance=Math.hypot(player.x-x,player.y-y,player.z-z);
    if(distance<range)choices.push([kind,.65*(1-distance/range)]);
  }
  for(const m of wildlife.mobs){
    const species=byWildKind[m.kind];
    if(species)nearby('mob_'+species.replaceAll('-','_'),m.x,m.y,m.z,22);
  }
  for(const m of mobs.mobs)if(!m.day)nearby('mob_stillwatch',m.x,m.y,m.z,18);
  const [x,y,z]=currentSkyWhale().pos;
  nearby('mob_sky_whale',x,y,z,120);
  if(choices.length){
    const [kind,strength]=choices[Math.floor(Math.random()*choices.length)];
    foley.play(kind,'soil',strength);
  }
}
function reactWild(m,gesture){
  if(!roomWorld||roomWorld.isHost){wildlife.react(m,gesture);return;}
  if(!m.netId)return;
  roomWorld.edit(['wildGesture',m.netId,gesture,[...targetEye(),...cameraDirection()]],mode==='survival'?++survivalEditSeq:undefined);
}
function verifyWildGesture(peer,v){
  const [,id,gesture,aim]=v;
  if(v.length!==4||!['startle','greet'].includes(gesture)||!Array.isArray(aim)||aim.length!==6||!aim.every(Number.isFinite))return null;
  const [x,y,z,dx,dy,dz]=aim,o=[x,y,z],l=Math.hypot(dx,dy,dz);
  if(Math.hypot(x-peer.x,z-peer.z)>1.15||y-peer.y<.38||y-peer.y>2.32||Math.abs(l-1)>.03)return null;
  const dir=[dx/l,dy/l,dz/l],terrain=castBlockRay(5,o,dir,(x,y,z)=>{const b=wildBlock(x,y,z);return b?{x,y,z,type:b.type}:null;});
  const hit=wildlife.target(o,dir,terrain?.distance);
  if(!hit||wildNetId(hit.mob)!==id)return null;
  wildlife.react(hit.mob,gesture);return {wild:true};
}
const mobNetFields=['id','x','y','z','yaw','hp','gaitPhase','gaitPace','age','flash','stroke','watched','navVisualY'];
const packNightMobs=()=>mobs.mobs.slice(0,8).map(m=>{
  const row=mobNetFields.map(k=>typeof m[k]==='boolean'?+m[k]:Number.isFinite(m[k])?Math.round(m[k]*1000)/1000:0);
  if(m.day)row.push(1,m.dash??0,m.wind??0);
  return row;
});
function updateRemoteNight(rows){
  if(!roomWorld||roomWorld.isHost||mode!=='survival')return;
  const seen=new Set(),previous=new Map(mobs.mobs.map(m=>[m.id,m])),next=[];
  for(const r of rows){
    if(!Array.isArray(r)||![mobNetFields.length,mobNetFields.length+3].includes(r.length)||!r.every(Number.isFinite)||!Number.isSafeInteger(r[0])||r[0]<=0||
      seen.has(r[0])||Math.max(...r.slice(1,4).map(Math.abs))>1e6||r[5]<=0||r[5]>NIGHT_MOB_HP)continue;
    const day=r.length===mobNetFields.length+3;
    if(day&&(r[13]!==1||r[5]>DAY_MOB_HP||r[14]<0||r[14]>1||r[15]<0||r[15]>1))continue;
    seen.add(r[0]);const mob=previous.get(r[0])??{id:r[0],x:r[1],y:r[2],z:r[3]};
    const was=mob.stroke;mob.day=day?1:0;mob.maxHp=day?DAY_MOB_HP:NIGHT_MOB_HP;
    for(let i=4;i<mobNetFields.length;i++)mob[mobNetFields[i]]=i===10||i===11?!!r[i]:r[i];
    mob.dash=day?r[14]:0;mob.wind=day?r[15]:0;
    mob.net=[r[1],r[2],r[3]];
    if(mob.stroke&&!was&&Math.hypot(mob.x-player.x,mob.z-player.z)<10)foley.play(mob.day?'mob_brambleback':'gloam','soil',.75);
    next.push(mob);
  }
  mobs.mobs.splice(0,mobs.mobs.length,...next);
}
function stepNightMobs(dt){
  if(roomWorld&&!roomWorld.isHost){
    const blend=1-Math.exp(-14*dt);
    for(const m of mobs.mobs)if(m.net){m.x+=(m.net[0]-m.x)*blend;m.y+=(m.net[1]-m.y)*blend;m.z+=(m.net[2]-m.z)*blend;}
    return;
  }
  if(!drawGloam)return;
  const dark=nightAt(dayClock.seconds),night=dark&&gameOptions.values.nightCreatures,day=!dark&&gameOptions.values.dayCreatures;
  const look={origin:viewMode?[player.x,player.y+player.eyeHeight,player.z]:firstPersonEye(),direction:cameraDirection()};
  nightHandSources=night?handLightSources():[];
  const club=[];
  if(roomWorld?.isHost)for(const [id,p] of roomWorld.avatars){
    if(performance.now()-p.at>1500)continue;
    const yaw=p.yaw+(p.headYaw??0),e=p.sneaking?1.25:1.48,cp=Math.cos(p.pitch);
    club.push({id,p,look:{origin:[p.x,p.y+e,p.z],direction:[Math.sin(yaw)*cp,Math.sin(p.pitch),-Math.cos(yaw)*cp]}});
    if(night&&roomWorld.equipment.get(id)?.some(isLightEmitter))nightHandSources.push({x:p.x,y:p.y+e*.82,z:p.z});
  }
  const spectator=isDead()&&roomWorld?.isHost;
  const base=spectator?club.shift():null;if(spectator&&!base)return;
  const damage=mobs.tick(dt,night,base?.p??player,touch?.enabled?2:3,base?.look??look,base?false:shadeExposure.hidden,club,
    (id,n,m)=>roomWorld?.hurtNight(id,m.day?[n,m.x,m.y,m.z,1]:[n,m.x,m.y,m.z]),day);
  if(damage&&base){const m=mobs.attacker;roomWorld.hurtNight(base.id,m.day?[damage,m.x,m.y,m.z,1]:[damage,m.x,m.y,m.z]);}
  for(const m of mobs.mobs){
    if(m.stroke&&!m.warned)foley.play(m.day?'mob_brambleback':'gloam','soil',.75);
    m.warned=m.stroke;
  }
  if(damage&&!base)hurtSurvival(damage,mobs.attacker?.day?'brambleback':'gloamling',mobs.attacker);
}
function castBlockRay(maxDistance = 7, origin=targetEye(), direction=cameraDirection(), read=getBlock,fluid='') {
  let x = Math.floor(origin[0]);
  let y = Math.floor(origin[1]);
  let z = Math.floor(origin[2]);
  const stepX = Math.sign(direction[0]);
  const stepY = Math.sign(direction[1]);
  const stepZ = Math.sign(direction[2]);
  const deltaX = direction[0] === 0 ? Infinity : Math.abs(1 / direction[0]);
  const deltaY = direction[1] === 0 ? Infinity : Math.abs(1 / direction[1]);
  const deltaZ = direction[2] === 0 ? Infinity : Math.abs(1 / direction[2]);
  let maxX = direction[0] === 0 ? Infinity : ((stepX > 0 ? x + 1 - origin[0] : origin[0] - x) * deltaX);
  let maxY = direction[1] === 0 ? Infinity : ((stepY > 0 ? y + 1 - origin[1] : origin[1] - y) * deltaY);
  let maxZ = direction[2] === 0 ? Infinity : ((stepZ > 0 ? z + 1 - origin[2] : origin[2] - z) * deltaZ);
  let previous = null;
  let distance = 0;
  for (let i = 0; i < Math.min(256,Math.ceil(maxDistance*2)+12) && distance <= maxDistance; i += 1) {
    const hit=read(x,y,z),material=BLOCK_BY_ID.get(hit?.type),plant=material?.plant;
    if(material?.fluid){
      if(fluid==='liquid'||fluid===hit.type||fluid==='source'&&hit.strength==null){
        const top=hit.type==='lava'?world.lavaSurface(x,y,z):world.waterSurface(x,y,z);
        const ray=top>0&&rayBounds(origin,direction,x,y,z,[0,0,0,1,top,1],maxDistance);
        if(ray)return {x,y,z,previous,distance:ray.distance,fluid:true,normal:ray.normal,type:hit.type};
      }
    }else if(material?.rock){
      let best=null;
      for(const pebble of pebbleParts(x,y,z)){
        const [ox,oz]=rotatePebbleXZ(pebble,origin[0]-x,origin[2]-z,true);
        const [dx,dy,dz]=direction,{c,s}=pebble;
        const ray=rayBounds([ox,origin[1]-y,oz],[dx*c+dz*s,dy,dz*c-dx*s],0,0,0,pebble.bounds,maxDistance);
        if(ray&&(!best||ray.distance<best.distance))best={x,y,z,previous,distance:ray.distance,pebble};
      }
      if(best)return best;
    }else if(material?.partial){
      let ray;
      if(isChest(hit.type)){
        const types=read===getBlock?world.getMeshType:(a,b,c)=>read(a,b,c)?.type;
        for(const bounds of worldChestHitboxes(hit.type,chestJoinMask(x,y,z,hit.type,types))){
          const piece=rayBounds(origin,direction,x,y,z,bounds,maxDistance);
          if(piece&&(!ray||piece.distance<ray.distance))ray=piece;
        }
      }else if(isBuildingFixture(hit.type)){
        const types=read===getBlock?world.getMeshType:(a,b,c)=>read(a,b,c)?.type;
        for(const bounds of placedFixtureBoxes(x,y,z,hit.type,false,types)){
          const piece=rayBounds(origin,direction,x,y,z,bounds,maxDistance);if(piece&&(!ray||piece.distance<ray.distance))ray=piece;
        }
      }else if(buildingShape(hit.type)){
        for(const bounds of buildingHitboxes(hit.type)){
          const piece=rayBounds(origin,direction,x,y,z,bounds,maxDistance);
          if(piece&&(!ray||piece.distance<ray.distance))ray=piece;
        }
      }else ray=rayBounds(origin,direction,x,y,z,placedFurnitureBounds(x,y,z,hit.type),maxDistance);
      if(ray){
        const n=ray.normal,adjacent=n?{x:x+n[0],y:y+n[1],z:z+n[2]}:previous;
        return {x,y,z,previous:adjacent,normal:ray.normal,distance:ray.distance,hitY:origin[1]+direction[1]*ray.distance-y};
      }
    }else if(hit&&hit.type!=='water'&&(!plant||plantRay(origin,direction,x,y,z,plant,maxDistance)))return {x,y,z,previous,distance,normal:previous?[previous.x-x,previous.y-y,previous.z-z]:null,hitY:origin[1]+direction[1]*distance-y};
    previous = { x, y, z };
    if (maxX < maxY && maxX < maxZ) {
      x += stepX; distance = maxX; maxX += deltaX;
    } else if (maxY < maxZ) {
      y += stepY; distance = maxY; maxY += deltaY;
    } else {
      z += stepZ; distance = maxZ; maxZ += deltaZ;
    }
  }
  return null;
}

const enemyHealth=document.querySelector('#enemy-health');
const enemyFill=enemyHealth.querySelector('i');
function paintEnemyHealth(target=null){
  const visible=!!target&&skill('read_fight')&&!ui.crosshair.hidden&&playing&&!isDead();
  if(enemyHealth.hidden===visible)enemyHealth.hidden=!visible;
  if(!visible)return;
  const {mob}=target,max=mob.maxHp??NIGHT_MOB_HP,hp=Math.min(max,Math.max(0,mob.hp));
  const value=String(Math.round(hp*100/max));
  if(enemyHealth.getAttribute('aria-valuenow')!==value){
    enemyHealth.setAttribute('aria-valuenow',value);enemyFill.style.width=value+'%';
  }
}
function aimedBlock(reach=7,ignoreCover=false){
  const origin=targetEye(),direction=cameraDirection();
  const read=ignoreCover?(x,y,z)=>{const b=getBlock(x,y,z);return isReplaceableCover(b?.type)?null:b;}:getBlock;
  const ground=castBlockRay(reach,origin,direction,read);
  const v=platformDemo;
  return (v?.assembled?rayVehicle(v,origin,direction,ground?.distance??reach,rayBounds):
    platformRay(v,origin,direction,ground?.distance??reach,rayBounds))??ground;
}
let marineHatchGate=null,lastHatchTransfer=-Infinity;
function aimMarineHatch(v,source,dir,max,target){
  if(!v?.assembled||v.pilot||!v.hatches?.length)return null;
  const targetHatch=target?.platform===v&&hatchInfo(target.cell?.id)?target.cell:null;
  const direct=rayMarineHatch(v,source,dir,Math.min(5,max+(targetHatch?1.5:0)));
  if(direct&&(direct.distance<=max||direct.cell===targetHatch))return direct;
  if(Math.abs(dir[1])<.70)return null;
  // First-person look-down intentionally leans the eye forward. At point
  // blank the reticle can overshoot the opening; accept the unleaned aim too,
  // but never if a different hull block or world block obstructs the ray.
  const head=[player.x,player.y+player.eyeHeight,player.z];
  const hit=rayMarineHatch(v,head,dir,2.6);
  if(!hit||castBlockRay(hit.distance-.01,head,dir))return null;
  const cover=rayVehicle(v,head,dir,hit.distance-.01,rayBounds);
  return !cover||cover.cell===hit.cell?hit:null;
}
function meleeReach(item){return item==='spear'?4.65:3.25;}
function aimPortalBlock(gate,dir){
  const ray=portalEditRay(gate,dir,7);if(!ray)return null;
  const {origin,direction,remaining}=ray;
  const other=linkedPortalRay(origin,direction,remaining);
  const cap=other?Math.max(0,other.distance-.002):remaining;
  if(cap<=0)return null;
  const rig=platformDemo;
  const hull=rig?.assembled?rayVehicle(rig,origin,direction,cap,rayBounds):platformRay(rig,origin,direction,cap,rayBounds);
  const hit=castBlockRay(Math.min(cap,hull?.distance??cap),origin,direction,world.getMeshBlock);
  if(!hit||hull&&hit.distance>=hull.distance-.001)return null;
  const now=performance.now();
  holdPortalCell(hit.x,hit.z,now+650);
  if(hit.previous)holdPortalCell(hit.previous.x,hit.previous.z,now+650);
  return {...hit,distance:gate.distance+hit.distance+.004,portal:gate.source.id,portalDest:gate.destination.id,
    portalYaw:Math.atan2(direction[0],-direction[2])};
}
function updateTarget() {
  ui.targetName.classList.remove('skill-reading');
  const source=targetEye(),dir=cameraDirection();
  const physical=debugFlight?null:aimedBlock();
  const gate=!debugFlight?linkedPortalRay(source,dir,Math.min(7,physical?.distance??7)):null;
  currentTarget=gate?aimPortalBlock(gate,dir):physical;
  if(npcGoAim)npcGoAim.point=gate||npcGoAim.kind&&npcGoAim.kind!=='area'?null:npcGoSpot(physical,npcGoAim.actor);
  const aimDistance=gate?.distance??physical?.distance??Infinity;
  marineHatchGate=debugFlight||gate?null:aimMarineHatch(platformDemo,source,dir,Math.min(5,aimDistance+.001),physical);
  currentMob=!debugFlight&&mode==='survival'&&started?mobs.target(source,dir,aimDistance,meleeReach(workingItem())):null;
  if(!debugFlight&&started&&!roomWorld){const a=anomalies.target(source,dir,Math.min(aimDistance,currentMob?.t??Infinity),meleeReach(workingItem()),true);if(a)currentMob=a;}
  currentWild=!debugFlight&&started?wildlife.target(source,dir,Math.min(aimDistance,currentMob?.t??Infinity)):null;
  currentDrop=!debugFlight&&mode==='survival'&&started&&playing&&!isDead()?drops.target(source,dir,player,Math.min(aimDistance,currentMob?.t??Infinity,currentWild?.t??Infinity)):null;
  npcAim=aimNpcHelper(source,dir,Math.min(aimDistance,currentMob?.t??Infinity,currentWild?.t??Infinity,currentDrop?.t??Infinity));
  if(npcAim){
    currentMob=currentWild=currentDrop=null;paintEnemyHealth(null);
    ui.crosshair.classList.add('targeting');ui.targetName.hidden=ui.crosshair.hidden;
    const label=companionName(npcAim,portalThai()?'ผู้ช่วย':'Companion')+(portalThai()?(touch?.enabled?' / แตะ Place เพื่อสั่ง':' / คลิกขวาเพื่อสั่ง'):(touch?.enabled?' / Place: orders':' / Right-click: orders'));
    if(ui.targetName.textContent!==label)ui.targetName.textContent=label;
    return;
  }
  const dormantAnomaly=currentMob?.anomaly&&(['idle','dormant'].includes(currentMob.mob.state))&&['false-door','cairn-hound','stairback','peekstone'].includes(currentMob.mob.key);
  paintEnemyHealth(!currentDrop&&!currentWild&&!dormantAnomaly&&currentMob?.mob.hp>0?currentMob:null);
  if(currentDrop){
    currentMob=currentWild=null;ui.crosshair.classList.add('targeting');ui.targetName.hidden=ui.crosshair.hidden;
    const item=currentDrop.item;ui.targetName.textContent=describeItem(item.id)+' x'+item.count+(touch?.enabled?' / Break to pick up':' / Click to pick up');return;
  }
  if(currentWild){currentMob=null;ui.crosshair.classList.add('targeting');ui.targetName.hidden=ui.crosshair.hidden;
    ui.targetName.textContent=WILD_SPECIES[currentWild.mob.kind].name+' / Passive';return;}
  if(currentMob){
    ui.crosshair.classList.add('targeting');ui.targetName.hidden=ui.crosshair.hidden;
    const {mob,t}=currentMob;
    if(currentMob.anomaly){const info=ANOMALY_FIELDS[mob.key];ui.targetName.textContent=dormantAnomaly?({ 'false-door':'Stone doorway','cairn-hound':'Stone cairn',stairback:'Stone steps',peekstone:'Fissured stone' }[mob.key]):info.name+(info.hp?' / '+Number(mob.hp.toFixed(1))+' HP':' / Passive');return;}
    const note=skill('read_fight')?' / '+t.toFixed(1)+' m / ~'+Math.ceil(mob.hp/meleePower(workingItem()))+' hits':'';
    const gear=skill('backup_blade');if(note||gear)ui.targetName.classList.add('skill-reading');
    const held=emptyHand?null:survival.slots[selectedSlot],life=toolLife(held?.id);
    const condition=gear?(life?' / '+Math.max(0,life-(held.wear??0))+' uses left':'')+' / '+Math.round(100*survival.guard/GUARD_STEPS)+'% guard':'';
    ui.targetName.textContent=(mob.day?DAY_MOB_NAME:NIGHT_MOB_NAME)+' / '+Number(mob.hp.toFixed(1))+' HP'+(mob.day&&mob.stroke?' / About to charge':'')+note+condition;return;
  }
  if(marineHatchGate){
    ui.crosshair.classList.add('targeting');ui.targetName.hidden=ui.crosshair.hidden;
    ui.targetName.textContent='Deck Hatch / Use: pass through';return;
  }
  const block = currentTarget?.platform?{type:currentTarget.type}:currentTarget ? getBlock(currentTarget.x, currentTarget.y, currentTarget.z) : null;
  ui.crosshair.classList.toggle('targeting', Boolean(block));
  ui.targetName.hidden = !block||ui.crosshair.hidden;
  ui.targetName.textContent = block
    ? BLOCK_BY_ID.get(block.type)?.name || block.type.replaceAll('_', ' ')
    : '';
  if(currentTarget?.portal&&block){ui.targetName.textContent+=portalThai()?' / ผ่านประตู':' / Through portal';return;}
  if(currentTarget?.platform){
    const v=currentTarget.platform;
    if(rigPart(block.type)===RIG_AIR){
      const k=platformKey(currentTarget.cell.x,currentTarget.cell.y,currentTarget.cell.z),size=v.airByVent.get(k);
      ui.targetName.textContent+=size?(v.mountedAirVents.has(k)?' / Wall duct: ':' / Dry cabin: ')+size+' cells':
        v.marine?' / No sealed cabin':' / Requires a Water Propeller';
    }
    else if(hatchInfo(block.type))ui.targetName.textContent+=' / Use: pass through';
    else if(vehicleCore(block.type))ui.targetName.textContent+=' / Mass '+v.mass+' / '+(v.marine?wetVehiclePropellers(v,ambientWaterAt)+'/'+v.propellers.length+' wet propellers':v.rotors?.length?v.rotors.length+' rotors':v.wheels.length+' wheels');
    else if(rigPart(block.type)===RIG_HELM&&helmPowered(v))ui.targetName.textContent+=helmLatches(v)?' / Latched':' / Direct';
    else ui.targetName.textContent+=currentTarget.cell.locked?' / Locked hull':' / Vehicle';
    return;
  }
  if(hatchInfo(block?.type)){ui.targetName.textContent+=roomWorld?' / Sealed':' / Use: pass through';return;}
  if(vehicleCore(block?.type)){ui.targetName.textContent+=readRigSelection([currentTarget.x,currentTarget.y,currentTarget.z])?' / Sneak + Use to assemble':' / Use Vehicle Selector';return;}
  if(block&&skill('ore_readout')&&miningOres.has(block.type)){
    const tool=workingItem()??'',rule=miningRule(inventoryBlock(block.type),tool);
    if(!rule.drop&&rule.reason)ui.targetName.textContent+=' / '+rule.reason;
    else if(rule.drop)ui.targetName.textContent+=' / '+(rule.seconds/miningRate(rule.wrongTool?null:tool,block.type)).toFixed(1)+'s to mine';
  }
  if(block&&skill('tree_label')){
    const leafSeed=saplingForLeaf(block.type),logSeed=saplingForLog(block.type);
    if(leafSeed)ui.targetName.textContent+=' / '+describeItem(leafSeed);
    else if(logSeed)ui.targetName.textContent+=' / '+(block.type==='poplar_log'?'Poplar (check foliage for color)':describeItem(logSeed));
  }
  if(block&&skill('soil_scout')&&(block.type==='tilled_soil'||CROPS.includes(block.type))){
    const {x,y,z}=currentTarget,py=y+Number(block.type==='tilled_soil');
    if(isTilledPlot(x,py,z)){
      const key=[activeWorld?.id,x,py,z].join(':'),now=performance.now();
      if(fieldSurveyCache?.key!==key||now>=fieldSurveyCache.until){
        const {ripe,growing,empty,blocked}=fieldSurvey([x,py,z],isTilledPlot,(a,b,c)=>getBlock(a,b,c)?.type);
        const note=' / Field: '+ripe+' ripe / '+growing+' growing / '+empty+' seeds needed'+(blocked?' / '+blocked+' blocked':'');
        fieldSurveyCache={key,until:now+250,note};
      }
      ui.targetName.classList.add('skill-reading');
      ui.targetName.textContent+=fieldSurveyCache.note;
    }
  }
  if(mode==='survival'&&block?.type===ARRAY_CORE){const a=targetArray(currentTarget,block.type);if(a)ui.targetName.textContent+=' / '+arrayPattern(a);}
  if(mode==='survival'&&block?.type===ARRAY_CHARGED)ui.targetName.textContent+=' / Survey Cache unlocked';
  if(mode==='survival'&&block?.type===RITUAL_ALTAR){
    const r=targetRitual(currentTarget,block.type);
    if(r)ui.targetName.textContent+=ritualOpen(r,world.getMeshType)?' / Passage opened':ritualAttuned()?' / Runes revealed: Use':' / The dark remembers those it hides';
  }
  if(mode==='survival'&&block?.type===FRACTURE_ORE&&echoLanternHeld())ui.targetName.textContent+=' / Resonating';
  if(mode==='survival'&&block?.type===WARD&&echoLanternHeld())ui.targetName.textContent+=' / Read the three marks: Use';
  if(mode==='survival'&&block?.type===CACHE)ui.targetName.textContent+=' / Use to recover';
  if(mode==='survival'&&block?.type===RITUAL_CACHE)ui.targetName.textContent+=' / Use to claim';
  if(block&&CROPS.includes(block.type)&&(skill('farm_guide')||skill('seed_resupply'))){
    const {x,y,z}=currentTarget,status=farm.growthStatus(x,y,z,dayClock.growthSeconds),watch=skill('seed_resupply');
    if(block.type===CROPS[2])ui.targetName.textContent+=(watch?' / 100%':'')+((skill('farm_pick')||skill('farm_sweep'))?' / Ready: use or break to harvest':' / Ready to harvest');
    else if(status&&watch){
      ui.targetName.classList.add('skill-reading');
      const seconds=Math.ceil(status.remaining);
      ui.targetName.textContent+=' / '+status.percent+'% / '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')+' to ripen';
    }else if(status)ui.targetName.textContent+=' / '+Math.ceil(status.remaining)+'s to ripen';
  }
}

function blockIntersectsPlayer(x, y, z, type) {
  const playerMinX = player.x - PLAYER_RADIUS, playerMaxX = player.x + PLAYER_RADIUS;
  const playerMinY = player.y, playerMaxY = player.y + (player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT);
  const playerMinZ = player.z - PLAYER_RADIUS, playerMaxZ = player.z + PLAYER_RADIUS;
  if(isBuildingFixture(type))return placedFixtureBoxes(x,y,z,type,true).some(b=>x+b[0]<playerMaxX&&x+b[3]>playerMinX&&y+b[1]<playerMaxY&&y+b[4]>playerMinY&&z+b[2]<playerMaxZ&&z+b[5]>playerMinZ);
  const b=type?worldFurnitureBounds(type):null;
  return x+(b?.[0]??0)<playerMaxX&&x+(b?.[3]??1)>playerMinX&&y+(b?.[1]??0)<playerMaxY&&y+(b?.[4]??1)>playerMinY&&z+(b?.[2]??0)<playerMaxZ&&z+(b?.[5]??1)>playerMinZ;
}


const farmAllowed=()=>mode==='survival'&&(!roomWorld||roomWorld.isHost);
const farmRate=()=>1+(skill('farm_growth')?.30:0)+skillBonus('crop');
const farmSneak=()=>player.sneaking||pressed.has('KeyC')||!!touch?.sneaking;
const isTilledPlot=(x,y,z)=>world.loaded(x,z)&&getBlock(x,y-1,z)?.type==='tilled_soil';
function farmPlot(x,y,z){
  if(!isTilledPlot(x,y,z))return false;
  const top=getBlock(x,y,z);return !top||CROPS.includes(top.type);
}
const heldStack=hand=>hand==='offhand'?survival.offhand:survival.slots[hand];
function spendFromHand(hand,item,n=1){
  if(!survival.spend(hand,n))return false;
  if(!heldStack(hand)){survival.refillHand(hand,item);updateSelectedName();}
  return true;
}
function wearHeldTool(hand,amount){
  if(!survival.useTool(hand,amount))return false;
  updateSelectedName();showToast(portalThai()?'ความทนทาน 0% · ซ่อมได้ที่โต๊ะซ่อม':'0% condition · repair it at a Repair Bench');return true;
}
function cultivateBlock(x,y,z,type,item,hand=selectedSlot){
  if(item==='wooden_hoe'&&(type==='grass'||type==='dirt')){
    if(gearWornOut(heldStack(hand))){showToast('Repair this hoe before tilling.');return true;}
    if(getBlock(x,y+1,z)){showToast('Clear the space above the soil first');return true;}
    if(!setEditedBlock(x,y,z,'tilled_soil'))return true;
    saveWorld(false);
    if((farmAllowed()&&(Math.random()<((skill('farm_hoe')?.35:0)+skillBonus('hoe'))||avoidWear(null)))||!wearHeldTool(hand,1))showToast('Soil tilled');
    foley.play('place','dirt');return true;
  }
  if(item==='berry_seed'&&type==='tilled_soil'){
    if(!inBuildRange(y+1)){showToast('Build limit: Y='+WORLD_CEILING);return true;}
    if(getBlock(x,y+1,z)){showToast('This plot is already occupied');return true;}
    const bag=hand==='offhand'?survival.offhand:survival.slots[hand],origin=[x,y+1,z];
    const wide=farmAllowed()&&skill('farm_row')&&!farmSneak();
    const row=bag?.id!=='berry_seed'?[]:wide?connectedFarm(origin,{passable:farmPlot,eligible:(a,b,c)=>!getBlock(a,b,c),radius:6,limit:Math.min(32,bag.count)}):[origin];
    const now=dayClock.growthSeconds,growth=farmRate();
    const reserved=row.filter(p=>farmPlot(...p)&&!getBlock(...p)&&farm.plant(...p,now,growth,false,true));
    if(!reserved.length){showToast('Cannot plant here');return true;}
    if(!spendFromHand(hand,item,reserved.length)){for(const p of reserved)farm.remove(...p,true);return true;}
    let planted=0;
    for(const p of reserved){if(setEditedBlock(...p,CROPS[0]))planted++;else{farm.remove(...p,true);survival.add('berry_seed',1);}}
    farm.save();
    if(!planted){showToast('Cannot plant here');return true;}
    queueSave(false);foley.play('place','dirt');
    showToast(planted>1?'Planted '+planted+' berry plots':'Berry seeds planted');return true;
  }
  return false;
}
function harvestBerry(x,y,z,{automatic=false,clear=false,previous=null,bundle=null}={}){
  if(!farmAllowed()||getBlock(x,y,z)?.type!==CROPS[2])return false;
  const order=cropHarvest(skill,{automatic,clear:clear||getBlock(x,y-1,z)?.type!=='tilled_soil'},Math.random,skillBonus);
  if(automatic&&getBlock(x,y-1,z)?.type!=='tilled_soil')return false;
  const above=getBlock(x,y+1,z)?.type==='torch';
  if(above)order.items.push({id:'torch',count:1});
  const reserved=bundle?new Set([...bundle.keys(),...order.items.map(item=>item.id)]).size:order.items.length;
  if(drops.normalCount()+reserved>MAX_WORLD_DROPS){if(!automatic&&!bundle)showToast('Pick up some loose items first');return false;}
  if(!setEditedBlock(x,y,z,order.replant?CROPS[0]:null))return false;
  if(order.replant&&!automatic&&!farm.plant(x,y,z,dayClock.growthSeconds,farmRate(),true,!!bundle)){
    setEditedBlock(x,y,z,CROPS[2]);return false;
  }
  if(!order.replant)farm.remove(x,y,z,!!bundle);
  if(above)setEditedBlock(x,y+1,z,null);
  for(const item of order.items){
    if(bundle){bundle.set(item.id,(bundle.get(item.id)??0)+item.count);continue;}
    const left=order.toPack?survival.addStack(item):item.count;
    if(left)drops.spawn({...item,count:left},{x:x+.5,y:y+(item.id==='torch'?1.25:.45),z:z+.5,vy:1.5,delay:.45});
  }
  if(!automatic&&!bundle){mastery.gainActivity('farming',12);playRoomableBreak(x,y,z,CROPS[2],previous);}
  if(!bundle)queueSave(false);return true;
}
function harvestField(x,y,z,previous){
  const clear=farmSneak(),sweep=skill('farm_sweep');
  if(clear||(!sweep&&!skill('farm_pick')))return harvestBerry(x,y,z,{clear,previous});
  const plots=connectedFarm([x,y,z],{passable:farmPlot,eligible:(a,b,c)=>getBlock(a,b,c)?.type===CROPS[2],radius:sweep?12:3,limit:sweep?96:16});
  if(plots.length<=1)return harvestBerry(x,y,z,{previous});
  const bundle=new Map();let n=0;
  for(const plot of plots)if(harvestBerry(...plot,{bundle}))n++;
  if(!n){showToast('Pick up some loose items first');return false;}
  farm.save();
  for(const [id,count] of bundle){
    const left=skill('farm_pouch')?survival.addStack({id,count}):count;
    if(left)drops.spawn({id,count:left},{x:x+.5,y:y+.45,z:z+.5,vy:1.5,delay:.45});
  }
  mastery.gainActivity('farming',12*n);playRoomableBreak(x,y,z,CROPS[2],previous);queueSave(false);
  showToast('Harvested '+n+' ripe plots');return true;
}
function growFarm(dt){
  farmElapsed+=dt;
  if(farmElapsed<.4)return;
  const elapsed=farmElapsed;farmElapsed=0;
  const auto=farmAllowed()&&skill('farm_auto')&&!isDead()&&!debugFlight;
  if(farm.scan(elapsed,(x,y,z)=>(getBlock(x,y,z)??world.getEdit(x,y,z))?.type,world.edit,{
    keepRipe:true,loaded:(x,z)=>world.loaded(x,z),
    automatic:auto?(x,y,z)=>Math.hypot(x+.5-player.x,y-player.y,z+.5-player.z)<=FARM_AUTOMATION_RADIUS
      &&harvestBerry(x,y,z,{automatic:true})?farmRate():false:null,
  }))queueSave(false);
}
function resetHandSwing(){
  handSwingStart=-Infinity;throwPower=0;handAction='break';offhandSwing=false;swordCombo=0;comboSword=queuedSword=null;
}
function swingMain(){
  const selected=workingItem();
  const sword=!playerModel&&selected&&selected.endsWith('_sword')?selected:null;
  if(sword&&sword===comboSword&&worldTime-handSwingStart<SWORD_SWEEP_SECONDS&&handAction==='break'){
    queuedSword=sword;return; // Buffer one visual stroke; never buffer damage.
  }
  queuedSword=null;
  const chaining=sword&&sword===comboSword&&handAction==='break'&&worldTime-handSwingStart<.9;
  swordCombo=sword?(chaining?-swordCombo:1):0;
  comboSword=sword;
  handSwingStart=worldTime;
  handAction='break';
  offhandSwing=false;
  if(selected&&selected.endsWith('_sword'))foley.play('swing',selected,.8);
  roomWorld?.swing('break');
}

function swapHands(){
  if(debugFlight||!playing||mode!=='survival')return;
  if(survival.swapOffhand(selectedSlot)){emptyHand=false;handButton.textContent='Hand: Hotbar';stopMining();updateSelectedName();}
}
let throwPending=null;
const throwMeter=document.querySelector('#throw-meter');
function cancelThrow(){
  throwPending=null;throwMeter.hidden=true;
}
function canThrowHeld(displayLock=false){
  const creative=mode==='creative'&&localPortals()&&portalIndex.size>0;
  const ready=started&&playing&&!debugFlight&&!platformDemo?.pilot&&!emptyHand&&!isDead()&&ui.inventory.hidden&&ui.pause.hidden&&
    (creative?isKnownItem(selectedVisual()):mode==='survival'&&!!survival.slots[selectedSlot]);
  if(ready&&!creative&&survival.isLocked(selectedSlot)){
    if(displayLock)showToast('Locked slot. Unlock it before dropping items.');
    return false;
  }
  return ready;
}
function startThrow(code,all=false){
  if(throwPending||!canThrowHeld(true))return;
  noteTitleHint('throw');
  throwPending={code,all,slot:selectedSlot,stack:heldThrowItem(),bag:survival,at:performance.now()};
}
function heldThrowItem(){return mode==='creative'?selectedVisual():survival.slots[selectedSlot];}
function sameThrow(p){
  return p&&canThrowHeld()&&p.slot===selectedSlot&&p.bag===survival&&p.stack===heldThrowItem();
}
function finishThrow(code,all=false){
  const p=throwPending;if(p?.code!==code)return;
  cancelThrow();
  if(sameThrow(p))throwHeld(p.all||all,performance.now()-p.at);
}
function paintThrow(){
  if(!throwPending)return;
  if(!sameThrow(throwPending)){cancelThrow();return;}
  const charge=throwCharge(performance.now()-throwPending.at);
  throwMeter.hidden=charge<=0;
  throwMeter.style.setProperty('--throw-charge',charge.toFixed(3));
}
function emitManualDrop(item,commit,hold=0){
  const pos={x:player.x,y:player.y+Math.max(.55,player.eyeHeight-.36),z:player.z,...throwVelocity(cameraDirection(),hold),delay:MANUAL_DROP_DELAY};
  if(!drops.canSpawn(item,pos)){showToast('Too many loose items nearby');return false;}
  // Persist the staged ground stack before debiting the source. On either
  // storage failure the source stays in place and the staged drop vanishes.
  const before=JSON.stringify(drops.snapshot());
  const staged=drops.spawn(item,pos);
  if(!staged)return false;
  let savedGround=false,accepted=false;
  try{
    survivalStorage.setItem(DROP_KEY,JSON.stringify(drops.snapshot()));savedGround=true;
    accepted=commit();
  }catch{}
  if(!accepted){
    const n=drops.items.indexOf(staged);if(n>=0)drops.items.splice(n,1);
    if(savedGround)try{survivalStorage.setItem(DROP_KEY,before);}catch{}
    dropsDirty=true;showToast('Could not save that throw');return false;
  }
  dropsDirty=false;
  throwPower=throwCharge(hold);handSwingStart=worldTime;handAction='throw';offhandSwing=false;
  swordCombo=0;comboSword=queuedSword=null;
  foley.play('throw',item.id,.72);return true;
}
function throwFromMenu(item,commit){
  return started&&!debugFlight&&mode==='survival'&&!isDead()&&!ui.inventory.hidden&&emitManualDrop(item,commit);
}
function throwHeld(all=false,hold=0){
  if(!canThrowHeld(true))return;
  if(mode==='creative'){emitManualDrop({id:selectedVisual(),count:1},()=>true,hold);return;}
  const bag=survival,index=selectedSlot,stack=bag.slots[index],amount=all?stack.count:1;
  emitManualDrop({...stack,count:amount},()=>!bag.isLocked(index)&&bag.withdraw(index,amount),hold);
}


const geology=new Set(['stone','cobble','sandstone','terra_cotta','packed_ice','shale','slate','granite','limestone','basalt']);
const isAxe=id=>['wooden_axe','stone_axe','iron_axe'].includes(id);
const forestXP=n=>mastery.gainActivity('forestry',n*(skill('forester')?1.5:1));
const woodYield=natural=>natural&&Math.random()<((skill('log_bonus')?.18:0)+skillBonus('timber'))?2:1;
function gatherLoot(item,x,y,z,direct=false,vy=1.7){
  const count=direct?survival.addStack(item):item.count;
  if(count)drops.spawn({...item,count},{x:x+.5,y:y+.45,z:z+.5,vy,delay:.45});
}
function timberHarvest(plan,[x,y,z],id,tool,natural){
  const axe=isAxe(tool),life=axe?toolLife(tool):0,left=life-(survival.slots[selectedSlot]?.wear??0);
  let count=1,wear=axe&&!avoidWear('axe_keep',.35)?1:0,pooled=0;
  const direct=skill('timber_satchel');
  if(plan&&axe&&skill('whole_tree')&&!player.sneaking&&plan.root.every((v,i)=>v===[x,y,z][i])){
    for(const p of plan.logs.filter(q=>q[0]!==x||q[1]!==y||q[2]!==z).slice(0,63)){
      if(wear>=left||drops.normalCount()>=MAX_WORLD_DROPS||blockIntersectsPlayer(...p))break;
      if(!setEditedBlock(...p,null))continue;
      const [a,b,c]=p;
      const n=woodYield(true);
      if(direct)pooled+=n;else gatherLoot({id,count:n},a,b,c,false,1.4);
      count++;
      if(!avoidWear('axe_keep',.35))wear++;
    }
  }
  if(pooled)gatherLoot({id,count:pooled},x,y,z,true,1.4);
  if(plan&&skill('replant')&&plan.root.every((v,i)=>v===[x,y,z][i])&&!getBlock(x,y,z)
    &&canPlantSapling(getBlock(x,y-1,z)?.type))setEditedBlock(x,y,z,plan.sapling);
  if(wear)wearHeldTool(selectedSlot,wear);
  if(natural)forestXP(4+Math.min(20,count-1)*2);
}
function craftXPFor(r,batches=1){
  let xp=skillCraftXP(r)*batches;
  if(!xp)return 0;
  const ingredients=r.rows?.flat()??[],tool=toolLife(r.id)>0;
  if(skill('woodwork')&&ingredients.some(s=>s==='plank'||s?.endsWith('_log')||s?.endsWith('_planks')))xp*=1.5;
  if(skill('mason')&&ingredients.some(s=>/cobble|stone|shale|sand|iron_ingot/.test(s)))xp*=1.5;
  if(skill('toolsmith')&&tool)xp*=1.5;
  return xp*(skill('practice')?1.25:1);
}
function craftActivity(r,batches=1){mastery.gainActivity('crafting',craftXPFor(r,batches));
}

const miningOres=new Set(['coal_ore','iron_ore',FRACTURE_ORE]);
function miningRate(tool,id){
  if(saplingForLog(id))return 1+(skill('fell_fast')?.20:0)+skillBonus('chop');
  if(saplingForLeaf(id))return 1+(skill('brush')?.35:0)+skillBonus('leaf');
  return (1+(skill('quick_chip')?.25:0)+(tool?.endsWith('_pickaxe')&&skill('deep_rhythm')?.15:0)+skillBonus('chip'))*(geology.has(id)&&skill('quarry')?1.20:1);
}
function miningDamage(root,block,tool,natural,drop,wear){
  const picked=tool?.endsWith('_pickaxe'),ore=miningOres.has(block.type)&&natural&&drop;
  let totalWear=(picked&&Math.random()<Math.min(.85,(skill('tempered')?.30:0)+(skill('evertool')?.45:0)+skillBonus('pick')))||avoidWear(null)?0:Number(wear),extras=0;
  const mend=ore&&picked&&skill('ore_mend')?2:0;
  if(ore&&picked&&skill('vein')&&!player.sneaking&&!farmSneak()){
    const stack=survival.slots[selectedSlot],left=toolLife(tool)-(stack?.wear??0);
    const same=(x,y,z)=>y>WORLD_FLOOR&&world.loaded(x,z)&&!world.getEdit(x,y,z)&&getBlock(x,y,z)?.type===block.type;
    const nodes=nearbyOre(root,same),direct=skill('ore_satchel');
    const budget=Math.max(0,(left-totalWear+mend)*2);
    for(const p of nodes.slice(0,budget)){
      if(drops.normalCount()>=MAX_WORLD_DROPS)break;
      if(!setEditedBlock(...p,null,block.type===FRACTURE_ORE?32:0))continue;
      if(!direct)gatherLoot({id:drop,count:1},...p);
      extras++;
    }
    if(direct&&extras)gatherLoot({id:drop,count:extras},...root,true);
    totalWear+=Math.ceil(extras/2);
  }
  if((totalWear||mend)&&toolLife(tool))wearHeldTool(selectedSlot,totalWear-mend);
  if(mode==='survival'&&natural){
    const mineable=wear||inventoryBlock(block.type)==='cobble'||block.type==='stone';
    const gain=ore?(9+extras*3)*(skill('survey')?1.3:1):mineable?2:drop&&/(?:_log|sand|shale|gravel|dirt)/.test(block.type)?1:0;
    mastery.gainActivity('mining',gain);
  }
}

function breakKelpColumn(x,y,z,previous){
  const levels=[];
  for(let height=y;inBuildRange(height)&&world.getMeshType(x,height,z)==='sea_kelp';height++)levels.push(height);
  if(!levels.length||levels.some(h=>!canRoomCoreEdit(x,h,z,"water")))return false;
  if(roomWorld?.isHost&&roomEditKeys.size+levels.filter(h=>!roomEditKeys.has([x,h,z].join(','))).length>ROOM_EDIT_LIMIT-12)return false;
  // Replace the waterlogged plant with water, not an air edit that cuts a hole in the ocean.
  for(const h of levels)if(!setEditedBlock(x,h,z,"water"))return false;
  playRoomableBreak(x,y,z,'sea_kelp',previous);
  if(levels.length>2)playRoomableBreak(x,levels.at(-1),z,'sea_kelp');
  return true;
}
function breakTarget() {
  if(rigPick){rigPickAction('a');return;}
  if(debugFlight||!playing)return;
  if(currentTarget?.portal){
    const before=currentTarget;updateTarget();
    if(currentTarget?.portal!==before.portal||currentTarget.portalDest!==before.portalDest||
        currentTarget.x!==before.x||currentTarget.y!==before.y||currentTarget.z!==before.z||currentMob||currentWild||currentDrop)return false;
  }
  if(mode!=='survival')swingMain();
  if(currentWild){reactWild(currentWild.mob,'startle');return;}
  // Applies before creative edits, multiplayer requests and crop harvesting.
  if(carriesWeapon())return false;
  if (!currentTarget) return;
  if(currentTarget.platform){
    return breakPlatformTarget(currentTarget);
  }
  if(roomWorld&&!roomWorld.isHost)return sendRoomEdit('break');
  const {x,y,z,previous}=currentTarget, block=getBlock(x,y,z);
  if(!block)return;
  if(block.type==='sea_kelp')return breakKelpColumn(x,y,z,previous);
  if(mode==='survival'&&isPuzzleBlock(block.type))return false;
  if(farmAllowed()&&block.type===CROPS[2])return harvestField(x,y,z,previous);
  const bunk=isBed(block.type)?bedPair(x,y,z,block.type,(a,b,c)=>world.getMeshType(a,b,c)):null;
  const linked=bunk??(isRepairBench(block.type)?repairBenchPair(x,y,z,block.type,world.getMeshType):doorLink(x,y,z,block.type,world.getMeshType));
  if(linked?.partner&&!canRoomCoreEdit(...linked.partner,null))return false;
  if(roomWorld&&stationLoot(block.type,[x,y,z].join(',')).length){showToast('Empty this station before breaking it online.');return false;}
  let miningCommit=null,lootCommit=null;
  const wasPlaced=!!world.getEdit(x,y,z),log=saplingForLog(block.type),leaf=saplingForLeaf(block.type);
  const fromTree=!wasPlaced||forestry.isManaged(x,y,z);
  const treePlan=log&&fromTree&&!roomWorld&&!player.sneaking?forestry.planFell(x,y,z,block.type):null;
  if(y===WORLD_FLOOR||mode==='survival'&&block.type==='bedrock'){showToast('Bedrock cannot be mined');return false;}
  if(mode==='survival'){
    const tool=workingItem()??'';
    const {drop,wear,blocked,reason}=miningRule(inventoryBlock(block.type),tool);
    if(blocked)return false;

    const ripeness=CROPS.indexOf(block.type),rewards=[];
    if(ripeness>=0)rewards.push([{id:ripeness===2?'wildberry':'berry_seed',count:ripeness===2?3:1},false]);
    if(drop){const lucky=!wasPlaced&&(miningOres.has(block.type)&&Math.random()<((skill('prospect')?.12:0)+skillBonus('ore'))||block.type==='stone'&&Math.random()<((skill('rubble')?.15:0)+skillBonus('stone')));
      rewards.push([{id:drop,count:buildingShape(block.type)?.half==='double'?2:log?woodYield(fromTree):lucky?2:1},false]);}
    if(leaf&&tool!=='shears'){for(const item of foliageLoot(block.type,skill,Math.random,skillBonus))rewards.push([item,false]);if(Math.random()<.24)rewards.push([{id:'wildberry',count:1},false]);}
    if(getBlock(x,y+1,z)?.type==='torch')rewards.push([{id:'torch',count:1},true]);
    if(linked?.partner&&getBlock(linked.partner[0],linked.partner[1]+1,linked.partner[2])?.type==='torch')
      rewards.push([{id:'torch',count:1},true]);
    if(drops.normalCount()+rewards.length+stationLoot(block.type,[x,y,z].join(',')).length>MAX_WORLD_DROPS){showToast('Pick up nearby items before mining more');return false;}
    const oreDirect=skill('ore_satchel')&&!wasPlaced&&miningOres.has(block.type);
    const woodDirect=skill('timber_satchel')&&fromTree&&(log||leaf);
    lootCommit=()=>{for(const [item,above] of rewards){
      if(above)drops.spawn(item,{x:x+.5,y:y+1.25,z:z+.5,vy:1.7,delay:.45});
      else gatherLoot(item,x,y,z,oreDirect||woodDirect&&(!!saplingForLog(item.id)||Object.hasOwn(FORESTRY_SAPLINGS,item.id)));
    }};
    if(reason)showToast(reason);
    if(!drop&&(block.type==='stone'||block.type==='cobble'))showToast('Craft a pickaxe to collect stone');
    if(log){
      const plan=treePlan??(fromTree&&(skill('whole_tree')||skill('replant'))?forestry.planFell(x,y,z,block.type):null);
      miningCommit=()=>timberHarvest(plan,[x,y,z],block.type,tool,fromTree);
    }else if(leaf){miningCommit=()=>{if(fromTree)forestXP(.5);if(tool==='shears'&&!avoidWear(null))wearHeldTool(selectedSlot,1);};}
    else miningCommit=()=>miningDamage([x,y,z],block,tool,!wasPlaced,drop,wear);
  }
  const scar=mode==='survival'&&block.type===FRACTURE_ORE?32:0;
  if(!setEditedBlock(x,y,z,null,scar))return false;
  if(!roomWorld&&!spillStation(block.type,[x,y,z].join(','),[x+.5,y+.55,z+.5])){
    setEditedBlock(x,y,z,block.type);return false;
  }
  lootCommit?.();miningCommit?.();
  if(treePlan){
    // Whole-tree mastery may already have harvested some or all of these logs.
    const logs=treePlan.logs.filter(([a,b,c])=>a===x&&b===y&&c===z||world.getMeshType(a,b,c)===block.type);
    startTreeFall({...treePlan,logs},[x,y,z],block.type);
  }
  if(scar){foley.play('hit','stone',.64);}
  playRoomableBreak(x,y,z,block.type,previous);
  if(linked?.partner){
    setEditedBlock(...linked.partner,null);
    const [px,py,pz]=linked.partner;
    if(getBlock(px,py+1,pz)?.type==='torch')world.edit(px,py+1,pz,null);
  }
  if(mode==='survival'){
    if(bunk&&dayClock.camp&&[bunk.anchor,[x,y,z],bunk.partner].some(p=>p?.every((n,i)=>n===dayClock.camp[i]))){
      dayClock.setCamp(null);
      if(waypointRoute.mark?.camp)waypointRoute.set(null);
    }
    if(stationItem(block.type)==='furnace')furnaces.remove([x,y,z].join(','));
    if(CROPS.includes(block.type))farm.remove(x,y,z);
    if(getBlock(x,y+1,z)?.type==='torch'){
      world.edit(x,y+1,z,null);
    }
    if(block.type==='tilled_soil'&&CROPS.includes(getBlock(x,y+1,z)?.type)){
      farm.remove(x,y+1,z);world.edit(x,y+1,z,null);
    }
    queueSave(false);saveDrops();
  }
  return true;
}


// Decorative ground cover is not a solid face: replacing it is equivalent
// to placing on the ground below. Keep preview and placement identical.
function buildContact(hit,read=world.getMeshType){
  return hit&&isReplaceableCover(read(hit.x,hit.y,hit.z))?{...hit,normal:[0,1,0],hitY:0}:hit;
}
function placedBlockRows(x,y,z,item,yaw,sneaking,against=null,contact=currentTarget){
  contact=buildContact(contact);
  const shape=buildingShape(item);
  if(shape){
    const normal=contact?.normal??(against?[x-against[0],y-against[1],z-against[2]]:[0,1,0]);
    const hitY=contact?.hitY??.5;
    const top=placementHalf(normal,hitY)==='top';
    const id=shape.kind==='slab'?(mergePlacedSlab(item,world.getMeshType(x,y,z),top?'top':'bottom')??slabPlacement(item,top?'top':'bottom')):stairPlacement(item,yaw,top);
    return [[x,y,z,resolveStair(id,x,y,z,world.getMeshType)]];
  }
  if(isBuildingFixture(item)){
    const normal=contact?.normal??(against?[x-against[0],y-against[1],z-against[2]]:null);
    const id=buildingFixturePlacement(item,yaw,{normal,hitY:contact?.hitY??.5});
    if(!id)return [];
    if(isSign(id)||isLadder(id)){const [dx,dy,dz]=signSupport(id)??ladderSupport(id);if(!fullFenceNeighbor(world.getMeshType(x+dx,y+dy,z+dz)))return [];}
    return [[x,y,z,id]];
  }
  if(item==='glass_block')return [[x,y,z,glassPlacement(sneaking)]];
  if(item==='chest')return chestPlacement(x,y,z,yaw,sneaking,world.getMeshType,against);
  if(item===RIG_AIR&&against)return [[x,y,z,orientedAirVent(x-against[0],y-against[1],z-against[2])]];
  if(item===HATCH)return [[x,y,z,placeHatch(yaw,!!against&&y<against[1])]];
  const direction=Math.round(yaw/(Math.PI/2));
  const face=rigPart(item)===RIG_WHEEL&&against&&y===against[1]&&Math.abs(x-against[0])+Math.abs(z-against[2])===1
    ?x>against[0]?0:z>against[2]?1:x<against[0]?2:3:direction;
  const id=(vehicleCore(item)||rigPart(item)===RIG_WHEEL||item===VEHICLE_HOME)?orientRigPart(item,face):isWindowItem(item)?windowFacing(yaw,item):orientedStation(item,yaw);
  return [[x,y,z,id]];
}

function useFluidBucket(item,hand){
  const scoop=item==='bucket',kind=item==='lava_bucket'?'lava':'water';
  const eye=targetEye(),dir=cameraDirection();
  const gate=linkedPortalRay(eye,dir,7);
  const hit=castBlockRay(gate?Math.max(0,gate.distance-.002):7,eye,dir,getBlock,scoop?'source':'liquid');
  if(roomWorld&&!roomWorld.isHost&&(kind==='lava'||hit?.type==='lava')){showToast('Only the host can change lava in a room.');return false;}
  let p=scoop?(hit?.fluid?hit:null):currentTarget?.previous;
  if(!scoop&&hit?.fluid){
    const b=getBlock(hit.x,hit.y,hit.z);
    if(b?.strength!=null||b?.type!==kind)p=hit;
    else if(hit.normal)p={x:hit.x+hit.normal[0],y:hit.y+hit.normal[1],z:hit.z+hit.normal[2]};
  }else if(!scoop&&hit?.previous)p=hit.previous;
  if(!p){showToast(scoop?'Aim at a water or lava source':'Aim at a face to pour');return false;}
  const {x,y,z}=p,b=getBlock(x,y,z),type=b?.type,fluid=BLOCK_BY_ID.get(type)?.fluid;
  if(!inBuildRange(y)||!world.loaded(x,z))return false;
  if(scoop?(!fluid||b.strength!=null):(b&&!fluid||type===kind&&b.strength==null)){
    showToast(scoop?'Only sources can be collected':'Use an open space to pour');return false;
  }
  const renewable=scoop&&type==='water'&&world.canRegenerateWater(x,y,z);
  const next=scoop?(type==='lava'?'lava_bucket':'water_bucket'):'bucket';
  const cooled=!scoop&&fluid&&kind!==type;
  const apply=()=>renewable||setEditedBlock(x,y,z,scoop?null:cooled?(type==='lava'&&b.strength==null?'obsidian':'cobble'):kind);
  const ok=mode==='creative'?apply()&&assignInventoryBlock(next)!==false:survival.exchangeHand(hand,item,{id:next,count:1},apply);
  if(ok){saveWorld(false);foley.play('place',cooled?'stone':scoop?type:kind,.82);updateSelectedName();}
  return ok;
}
const echoLanternHeld=()=>selectedVisual()===ECHO_LANTERN||offhandItem()===ECHO_LANTERN;
let echoCache=null;
const echoFaces=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
function echoSigns(eye){
  const [x,y,z]=eye,cx=chunkCoord(x),cz=chunkCoord(z);
  if(y>terrainHeight(Math.floor(x),Math.floor(z),profile)-4)return [];
  if(echoCache?.profile===profile&&echoCache.cx===cx&&echoCache.cz===cz&&worldTime>=echoCache.time&&worldTime-echoCache.time<.4)
    return echoCache.signs;
  const d=f=>(f.x+.5-x)**2+(f.y+.47-y)**2+(f.z+.5-z)**2;
  const signs=[];
  for(const f of world.fractureOresNear(cx,cz,1)){
    if(d(f)>27**2)continue;
    for(const [a,b,c] of echoFaces){
      if(world.getMeshType(f.x+a,f.y+b,f.z+c))continue;
      if((x-f.x-.5)*a+(y-f.y-.5)*b+(z-f.z-.5)*c<.5)continue;
      signs.push({kind:'rune',x:f.x+a*.76,y:f.y+b*.76,z:f.z+c*.76,phase:(f.x+f.z)*.31});
      break;
    }
  }
  signs.sort((a,b)=>d(a)-d(b));signs.length=Math.min(signs.length,8);
  echoCache={profile,cx,cz,time:worldTime,signs};return signs;
}
const ritualAttuned=()=>shadeExposure.hidden||!gameOptions.values.nightCreatures;
function targetRitual(hit,type){
  return ritualAt(liminalPlanner.hallSite,CAVE_HALL_CELL,profile,hit.x,hit.y,hit.z,type);
}
const isPuzzleBlock=id=>id===ARCHIVE||Object.hasOwn(VAULT_BLOCKS,id)||Object.hasOwn(RITUAL_BLOCKS,id)||Object.hasOwn(ARRAY_BLOCKS,id);
const targetArray=(hit,type)=>arrayAt(liminalPlanner.hallSite,CAVE_HALL_CELL,profile,hit.x,hit.y,hit.z,type);
const arrayPattern=a=>a.order.map(i=>RELAY_LABELS[i]).join(' → ');
const archiveWasDecoded=([x,y,z])=>expedition.read().some(r=>r[0]===x&&r[1]===y&&r[2]===z&&r[3]==='archive'&&r[4]===2);
function archiveWardCharged(plan){
  if(!gameOptions.values.nightCreatures)return true;
  const route=caveShadeRoute(plan.site);
  // Don't strand a save if edits make the patrol impossible to construct.
  if(!route)return true;
  const [x,y,z]=plan.ward;
  for(let offset=0;offset<=VAULT_AFTERGLOW;offset+=1.5){
    if(worldTime<offset)break;
    if(caveBlackoutAt(sampleCaveBlackout(route,worldTime-offset),x+.5,y+.5,z+.5)>.55)return true;
  }
  return false;
}
function openArchiveVault(hit,type){
  const {x,y,z}=hit;
  const p=vaultAt(liminalPlanner.hallSite,CAVE_HALL_CELL,profile,x,y,z,type);
  if(!p)return false;
  const decoded=archiveWasDecoded(p.archive);
  const result=useArchiveVault(p,type,{read:world.getMeshType,decoded,lamp:echoLanternHeld(),
    charged:()=>archiveWardCharged(p),edit:setEditedBlock,award:()=>survival.addExact(MOSAIC,4)});
  if(decoded)expedition.record(p.ward,'vault',vaultStage(p,world.getMeshType));
  if(result==='opened'||result==='reward'){
    saveWorld(false);updateSelectedName();swingMain();
    foley.play(result==='opened'?'door':'pickup',result==='opened'?'stone':MOSAIC,.65);
  }
  showToast({unread:'The ward is silent. Read this hall\'s Echo Archive first.',lamp:'Hold an Echo Lantern to read the three marks.',
    waiting:'Let the roaming dark cross the Threefold Ward, then use it.',opened:'Threefold Seal released. Look for the stairs beside the ward.',
    open:'The stairs beside the ward are open.',closed:'The Threefold Ward still binds the reliquary.',
    full:'Make room for four Echo Mosaic blocks.',reward:'Recovered four Echo Mosaic blocks.',recovered:'The reliquary has already been recovered.'}[result]);
  return true;
}
function useArchive(hit,type){
  if(type!==ARCHIVE)return false;
  const {x,y,z}=hit;
  const site=liminalPlanner.hallSite(Math.floor(x/CAVE_HALL_CELL),Math.floor(z/CAVE_HALL_CELL),profile);
  if(!archiveAt(site,x,y,z))return false;
  const p=vaultPlan(site);
  const reading=echoLanternHeld();
  const prior=expedition.read().find(r=>r[0]===x&&r[1]===y&&r[2]===z&&r[3]==='archive');
  if(prior?.[4]===2){expedition.record(p.ward,'vault',vaultStage(p,world.getMeshType));showToast('Where Shadows Stop / Read the lead in Map > Journal');return true;}
  expedition.record([x,y,z],'archive',reading?2:0);
  if(reading){expedition.record(p.ward,'vault',vaultStage(p,world.getMeshType));swingMain();foley.play('place','stone',.55);showToast('Decoded / New lead: Where Shadows Stop');}
  else showToast('Faint script. An Echo Lantern might make it readable.');
  return true;
}
function useArray(hit,type){
  if(!Object.hasOwn(ARRAY_BLOCKS,type))return false;
  const a=targetArray(hit,type);
  const row=resonance.step(a,type,{read:world.getMeshType,edit:setEditedBlock,award:()=>survival.addExact(ECHO_LANTERN,1)});
  if(!row)return false;
  expedition.record(a.core,'array',row.stage);
  const {result,progress}=row;
  if(result==='solved'||result==='claimed'){saveWorld(false);updateSelectedName();swingMain();}
  if(['match','solved','claimed'].includes(result))foley.play(result==='claimed'?'pickup':'place',result==='claimed'?ECHO_LANTERN:'stone',.53+progress*.12);
  showToast(({pattern:arrayPattern(a)+(progress?' / '+progress+' of 3':' / Use the relays in order'),match:'Relay linked '+progress+' of 3',reset:'The sequence broke. Start again with '+RELAY_LABELS[a.order[0]]+'.',listen:'Listen at the Resonance Array first.',sealed:'Link the three relays to unlock this cache.',ready:row.stage===2?'Survey Cache already recovered.':'Survey Cache unlocked.',solved:'All relays linked. Survey Cache unlocked.',full:'Make room in your pack first.',claimed:'Recovered an Echo Lantern.',looted:'Survey Cache already recovered.'})[result]);
  return true;
}
function useRitual(hit,type){
  const ritual=targetRitual(hit,type);
  const result=ritualAction(ritual,type,{
    read:world.getMeshType,hidden:shadeExposure.hidden,weather:gameOptions.values.nightCreatures,
    edit:setEditedBlock,award:()=>survival.addExact('echo_shard',2)
  });
  if(!result)return false;
  expedition.record(ritual.altar,'altar',result==='claimed'||(result==='open'&&world.getMeshType(...ritual.cache)==='basalt')?2:['unsealed','open','full'].includes(result)?1:0);
  if(result==='unsealed'||result==='claimed'){
    saveWorld(false);swingMain();updateSelectedName();foley.play(result==='unsealed'?'door':'pickup',result==='unsealed'?'stone':'amber_lantern',.7);
  }
  showToast({open:'The passage beside the altar is open',unsealed:'Stone slides away beside the altar',dormant:'The runes are silent. Remain still in the roaming shadow.',sealed:'The altar still binds the reliquary',full:'Make room in your pack first',claimed:'Recovered two Echo Shards. Try crafting one with a lantern.'}[result]);
  return true;
}
function cancelBuildLine(){
  lineDrag=null;lineHud.hidden=true;
}
function buildDragReady(){
  return started&&playing&&ui.pause.hidden&&!roomWorld&&!debugFlight&&!rigPick&&!platformDemo?.pilot&&!liveWorldMenu()&&!isDead();
}
function draggableBlock(item,x,y,z){
  if(buildingShape(item)||isConnectedFixture(item))return !BLOCK_BY_ID.get(item)?.internal;
  const mat=BLOCK_BY_ID.get(item);
  if(!mat||mat.partial||mat.plant||mat.fluid||mat.cutout||mat.internal||
    item==='bedrock'||item===FRACTURE_ORE||item==='torch'||isDoorItem(item)||isBed(item)||
    isSign(item)||['chest','furnace','crafting_table',STONECUTTER].includes(stationItem(item))||vehicleCore(item)||isVehicleHome(item)||rigPart(item)!==item||item===RIG_AIR||item===HATCH||item===RIG_WHEEL)return false;
  const rows=placedBlockRows(x,y,z,item,player.yaw,player.sneaking);
  return rows.length===1&&rows[0][3]===item;
}
function mergeDestinationAllowed(x,y,z,id){
  const existing=buildingShape(getBlock(x,y,z)?.type),result=buildingShape(id);
  return result?.kind==='slab'&&result.half==='double'&&existing?.kind==='slab'&&existing.half!=='double'&&existing.base===result.base;
}
function buildDragCellAllowed(x,y,z,id){
  if(!inBuildRange(y)||!world.loaded(x,z)||!canRoomCoreEdit(x,y,z,id)||
    mode!=='creative'&&Math.hypot(x+.5-player.x,y+.5-player.y,z+.5-player.z)>12)return false;
  const block=getBlock(x,y,z);
  if(block&&!isReplaceableCover(block.type)&&block.type!=='water'&&!mergeDestinationAllowed(x,y,z,id))return false;
  const bounds=worldFurnitureBounds(id)??[0,0,0,1,1,1],box=bounds.map((v,i)=>v+[x,y,z][i%3]);
  return !platformDemo||!(platformDemo.assembled?vehicleCollides(platformDemo,box):platformBoxCollision(platformDemo,box));
}
function dragBlockType(item,drag,x,y,z){
  const shape=buildingShape(item);
  if(!shape)return item;
  const half=drag.half??placementHalf(drag.contact?.normal,drag.contact?.hitY??.5);
  return shape.kind==='slab'?(mergePlacedSlab(item,getBlock(x,y,z)?.type,half)??slabPlacement(item,half)):stairPlacement(item,drag.yaw,half==='top');
}
function startBuildDrag(x,y,z,item,contact=currentTarget,half=null){
  if(isSign(item))return false;
  const creative=mode==='creative';
  const drag={start:[x,y,z],item,slot:selectedSlot,heightOffset:0,yaw:player.yaw,contact:buildContact(contact),half,
    sideLimit:creative?CREATIVE_BUILD_LINE_LIMIT:BUILD_LINE_LIMIT,volumeLimit:creative?CREATIVE_BUILD_DRAG_VOLUME_LIMIT:BUILD_DRAG_VOLUME_LIMIT,eye:targetEye(),direction:cameraDirection()};
  if(!buildDragReady()||!draggableBlock(item,x,y,z)||!buildDragCellAllowed(x,y,z,dragBlockType(item,drag,x,y,z)))return false;
  stopMining();lineDrag=drag;refreshBuildGuide();return true;
}
function currentLine(){
  if(!lineDrag||!buildDragReady()||lineDrag.slot!==selectedSlot||lineDrag.item!==selectedVisual())return null;
  const {item,start}=lineDrag,creative=mode==='creative';
  // Starting click remains seven blocks; only an active offline Creative drag
  // can aim farther. Don't target through a vehicle or linked portal.
  const eye=targetEye(),direction=cameraDirection(),reach=creative?CREATIVE_BUILD_DRAG_REACH:7;
  const moved=Math.hypot(...eye.map((v,i)=>v-lineDrag.eye[i]))>.15||direction.reduce((n,v,i)=>n+v*lineDrag.direction[i],0)<.99995;
  // Once the drag actually moves, ignore grass/flowers/pebbles along the ray.
  // A short click still places exactly at the originally selected cell.
  const hit=moved?(aimedBlock(reach,true)??aimedBlock(reach)):null;
  const portal=moved&&(currentTarget?.portal||linkedPortalRay(eye,direction,Math.min(reach,hit?.distance??reach)));
  let end=!moved?[start[0],start[1]+lineDrag.heightOffset,start[2]]:null;
  if(hit&&!hit.platform&&!hit.portal&&!portal){
    const direct=mergeSlab(item,getBlock(hit.x,hit.y,hit.z)?.type,hit.normal);
    const mergeHere=direct&&mergePlacedSlab(item,getBlock(hit.x,hit.y,hit.z)?.type,lineDrag.half??placementHalf(lineDrag.contact?.normal,lineDrag.contact?.hitY??.5));
    const spot=isReplaceableCover(getBlock(hit.x,hit.y,hit.z)?.type)||mergeHere?hit:hit.previous;
    if(spot)end=[spot.x,spot.y+lineDrag.heightOffset,spot.z];
  }
  const idAt=(x,y,z)=>dragBlockType(item,lineDrag,x,y,z);
  const data=planBuildDrag(start,end,(x,y,z)=>buildDragCellAllowed(x,y,z,idAt(x,y,z)),
    (x,y,z)=>{
      const id=idAt(x,y,z),old=getBlock(x,y,z);
      // Preserve occupied construction and the player's space. A compatible
      // opposite slab and replaceable ground cover remain valid destinations.
      return blockIntersectsPlayer(x,y,z,id)||!!old&&!isReplaceableCover(old.type)&&old.type!=='water'&&!mergeDestinationAllowed(x,y,z,id);
    },{sideLimit:lineDrag.sideLimit,volumeLimit:lineDrag.volumeLimit});
  const count=creative?Infinity:survival.slots[selectedSlot]?.count??0;
  const rows=buildingShape(item)?buildingDragRows(data.cells,item,lineDrag):null;
  return {...data,item,count,rows,sideLimit:lineDrag.sideLimit,short:count<data.cells.length};
}
function refreshBuildGuide(){
  if(!lineDrag)return null;
  const p=currentLine();
  if(!p){cancelBuildLine();return null;}
  lineHud.hidden=!hudVisible;
  const n=p.cells.length;
  const size=p.width?p.width+' × '+p.height+' × '+p.depth+' / ':'';
  const label=p.reason?size+p.reason:((p.volume>1?size:'')+n+' block'+(n===1?'':'s')+
    (p.skipped?' / '+p.skipped+' skipped':'')+(Number.isFinite(p.count)?' / '+p.count+' in hand':'')+
    (p.short?' / Need more blocks':p.limited?' / Limit '+p.sideLimit+' per side':' / Scroll for height · Release to place'));
  if(lineHud.firstElementChild.textContent!==label)lineHud.firstElementChild.textContent=label;
  return hudVisible?p:null;
}
function finishBuildDrag(){
  if(!lineDrag)return false;
  updateTarget();const p=currentLine();cancelBuildLine();
  if(!p)return true;
  if(p.reason||p.short){showToast(p.reason||'Not enough blocks in hand');return true;}
  if(!p.cells.length){if(p.skipped)showToast('No empty placement cells');return true;}
  if(mode==='survival'&&!spendFromHand(selectedSlot,p.item,p.cells.length))return true;
  for(const row of p.rows??p.cells.map(pos=>[...pos,p.item]))setEditedBlock(...row);
  handSwingStart=worldTime;handAction='place';offhandSwing=false;queuedSword=null;
  if(p.cells.length>1)showToast('Placed '+p.cells.length+' blocks');
  foley.play('place',p.item,.65);updateTarget();return true;
}
function buildingDragRows(cells,item,drag){
  const pending=new Map(),key=(x,y,z)=>[x,y,z].join(',');
  const read=(x,y,z)=>pending.get(key(x,y,z))??world.getMeshType(x,y,z);
  const shape=buildingShape(item);
  for(const [x,y,z] of cells){
    const id=dragBlockType(item,drag,x,y,z);
    pending.set(key(x,y,z),id);
  }
  if(shape.kind==='stairs'){
    for(const [x,y,z] of cells)for(const [dx,dz] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
      const a=x+dx,c=z+dz,k=key(a,y,c),id=read(a,y,c),next=resolveStair(id,a,y,c,read);
      if(next!==id)pending.set(k,next);
    }
  }
  return [...pending].map(([k,id])=>[...k.split(',').map(Number),id]);
}
let buildingGuideKey='',buildingGuideBuffer=null,buildingFillBuffer=null,buildingFillCount=0;
const buildingWorldSolid=(x,y,z)=>{
  const id=world.getMeshType(x,y,z),m=BLOCK_BY_ID.get(id);
  if(!m||m.plant||m.fluid||m.cutout)return null;
  if(buildingShape(id))return id;
  return m.partial?null:true;
};
function drawBuildingGuide(rows,projection,view,ox,oz,invalid=false){
  if(!rows?.length||!buildingPreviewProgram)return;
  const key=JSON.stringify(rows)+'@'+ox+','+oz+'#'+world.craftingRangeRevision;
  if(!buildingGuideBuffer)buildingGuideBuffer=gl.createBuffer();
  if(key!==buildingGuideKey){
    const vertices=buildingPreviewEdges(rows,ox,oz,buildingWorldSolid);
    buildingGuideCount=vertices.length/3;
    gl.bindBuffer(gl.ARRAY_BUFFER,buildingGuideBuffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.DYNAMIC_DRAW);
    if(!buildingFillBuffer)buildingFillBuffer=gl.createBuffer();
    const fill=buildingPreviewFaces(rows,ox,oz,buildingWorldSolid);buildingFillCount=fill.length/3;
    gl.bindBuffer(gl.ARRAY_BUFFER,buildingFillBuffer);gl.bufferData(gl.ARRAY_BUFFER,fill,gl.DYNAMIC_DRAW);
    buildingGuideKey=key;
  }
  const program=buildingPreviewProgram,blend=gl.isEnabled(gl.BLEND),cull=gl.isEnabled(gl.CULL_FACE);
  const depthWrite=gl.getParameter(gl.DEPTH_WRITEMASK);
  gl.useProgram(program);
  const pos=gl.getAttribLocation(program,'aPosition'),bias=gl.getUniformLocation(program,'uDepthBias');
  gl.enableVertexAttribArray(pos);
  gl.uniformMatrix4fv(gl.getUniformLocation(program,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(program,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(program,'uOutlineColor'),...(invalid?[1,.42,.46]:[.43,1,.82]));
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  gl.enable(gl.CULL_FACE);
  const oldCull=gl.getParameter(gl.CULL_FACE_MODE),oldFront=gl.getParameter(gl.FRONT_FACE);
  gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
  gl.bindBuffer(gl.ARRAY_BUFFER,buildingFillBuffer);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
  gl.uniform1f(bias,.000008);gl.uniform1f(gl.getUniformLocation(program,'uOutlineAlpha'),.15);
  gl.drawArrays(gl.TRIANGLES,0,buildingFillCount);
  gl.disable(gl.CULL_FACE);
  gl.bindBuffer(gl.ARRAY_BUFFER,buildingGuideBuffer);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
  gl.uniform1f(bias,.000025);gl.uniform1f(gl.getUniformLocation(program,'uOutlineAlpha'),.9);
  gl.drawArrays(gl.LINES,0,buildingGuideCount);
  gl.cullFace(oldCull);gl.frontFace(oldFront);if(cull)gl.enable(gl.CULL_FACE);
  gl.depthMask(depthWrite);if(!blend)gl.disable(gl.BLEND);
}let buildingGuideCount=0;
function drawBuildingPlacement(projection,view,ox,oz,drag){
  if(!started||!playing||!hudVisible||debugFlight||liveWorldMenu())return;
  if(drag?.rows){drawBuildingGuide(drag.rows,projection,view,ox,oz,!!drag.reason||drag.short);return;}
  if(lineDrag)return;
  const item=selectedVisual(),hit=currentTarget;
  if(!buildingShape(item)||!hit||hit.platform||hit.portal||currentMob||currentWild)return;
  const combined=mergeSlab(item,getBlock(hit.x,hit.y,hit.z)?.type,hit.normal);
  if(combined){drawBuildingGuide([[hit.x,hit.y,hit.z,combined]],projection,view,ox,oz,!buildDragCellAllowed(hit.x,hit.y,hit.z,combined)||blockIntersectsPlayer(hit.x,hit.y,hit.z,combined));return;}
  const spot=isReplaceableCover(getBlock(hit.x,hit.y,hit.z)?.type)?hit:hit.previous;
  if(!spot||!inBuildRange(spot.y))return;
  const rows=placedBlockRows(spot.x,spot.y,spot.z,item,player.yaw,player.sneaking,[hit.x,hit.y,hit.z],hit);
  drawBuildingGuide(rows,projection,view,ox,oz,!buildDragCellAllowed(spot.x,spot.y,spot.z,rows[0][3])||blockIntersectsPlayer(spot.x,spot.y,spot.z,rows[0][3]));
}
function drawBuildLineGuide(projection,view,ox,oz,p){
  if(!p?.cells.length||!lineGuideBuffer||p.rows)return;
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,lineGuideBuffer);
  const key=p.cells.map(q=>q.join(',')).join('/')+'@'+ox+','+oz;
  if(lineDrawKey!==key){lineDrawKey=key;gl.bufferData(gl.ARRAY_BUFFER,oreWireVertices(p.cells,ox,oz),gl.DYNAMIC_DRAW);}
  const pos=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),...(p.reason||p.short?[1,.42,.46]:[.43,1,.82]));
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),.85);
  gl.lineWidth(1);gl.drawArrays(gl.LINES,0,p.cells.length*24);
}
const rigPickHud=document.createElement('section');
rigPickHud.id='rig-pick';rigPickHud.hidden=true;rigPickHud.setAttribute('aria-label','Vehicle Selector');
const rigPickStatus=document.createElement('output');rigPickHud.append(rigPickStatus);
const rigPickButtons=new Map();
for(const [action,label] of [['a','LMB • A / Add'],['b','RMB • B / Remove'],['mode','R • Box'],['source','V • Aim'],['clear','⌫ Clear'],['save','Enter • Save'],['cancel','Esc • Exit']]){
  const button=document.createElement('button');button.type='button';button.dataset.rigPick=action;button.textContent=label;
  button.addEventListener('pointerdown',e=>e.preventDefault());
  button.addEventListener('click',()=>rigPickAction(action));rigPickHud.append(button);rigPickButtons.set(action,button);
}
document.body.append(rigPickHud);
const rigSelectionKey=p=>worldKey()+':rig-selection:'+platformKey(...p);
function readRigSelection(p){
  const key=rigSelectionKey(p);
  if(rigSelections.has(key))return rigSelections.get(key);
  if(roomWorld)return null;
  let result=null;try{result=JSON.parse(gameStorage.getItem(key)??'null');}catch{}
  rigSelections.set(key,result);return result;
}
function rememberRigSelection(p,selection){
  const key=rigSelectionKey(p);rigSelections.set(key,selection);
  if(!roomWorld){try{gameStorage.setItem(key,JSON.stringify(selection));}catch{showToast('Selection saved for this session only.');}}
  rigGuide=null;
}
function forgetRigSelection(p){
  if(!p)return;
  const key=rigSelectionKey(p);rigSelections.delete(key);
  if(!roomWorld)try{gameStorage.removeItem(key);}catch{}
}
function openRigPick(origin){
  if(debugFlight||platformDemo?.pilot||isDead())return false;
  if(roomWorld?.isHost&&!roomCoreAccess?.mayDrive(roomWorld.member,origin))return false;
  const prior=readRigSelection(origin),mode=prior?.[0]==='pick'?'pick':'box';
  const draft=Array.isArray(prior?.[1])?prior[1]:[];
  rigPick={origin,camera:{x:player.x,y:player.y,z:player.z,yaw:player.yaw,pitch:player.pitch},mode,source:'aim',
    corners:mode==='box'?draft.slice(0,2):[],points:new Map(mode==='pick'?draft.map(p=>[platformKey(...p),p]):[])};
  pressed.clear();stopMining();cancelThrow();rigGuide=null;rigPickGuide=null;rigPickHover=null;mouseDragging=false;
  paintRigPick();return true;
}
function closeRigPick(relock=true){
  if(!rigPick)return;
  rigPick=null;rigPickGuide=null;rigPickHover=null;rigPickHud.hidden=true;pressed.clear();mouseDragging=false;
  lastChunkWindow=null;
  if(relock&&!touch?.enabled&&playing&&!pointerLocked)requestPointer();
}
function rigPickEye(c=rigPick.camera){return [c.x,c.y+EYE_HEIGHT,c.z];}
function rigPickDirection(c=rigPick.camera){const cp=Math.cos(c.pitch);return [Math.sin(c.yaw)*cp,Math.sin(c.pitch),-Math.cos(c.yaw)*cp];}
function rigPickPoint(){
  const {camera,source,origin}=rigPick;
  let p;
  if(source==='position')p=[camera.x,camera.y,camera.z].map(Math.floor);
  else{
    const hit=castBlockRay(42,rigPickEye(),rigPickDirection(),getBlock);
    if(hit)p=[hit.x,hit.y,hit.z];
  }
  return p&&rigWithinSave(origin,p)&&validRoomCell(...p)?p:null;
}
function stepRigPick(dt){
  const {camera:c,origin}=rigPick;
  const f=Number(forwardDown())-Number(pressed.has('KeyS'))+(touch?.axis.forward??0);
  const s=Number(pressed.has('KeyD'))-Number(pressed.has('KeyA'))+(touch?.axis.x??0);
  const u=Number(pressed.has('Space')||touch?.jumpHeld)-Number(pressed.has('KeyC')||touch?.sneaking);
  const speed=(pressed.has('ShiftLeft')||pressed.has('ShiftRight')?28:11)*dt/Math.max(1,Math.hypot(f,s,u));
  const v=Math.sin(c.yaw),w=Math.cos(c.yaw);
  const max=73;
  c.x=Math.max(origin[0]-max,Math.min(origin[0]+max,c.x+(v*f+w*s)*speed));
  c.y=Math.max(Math.max(1,origin[1]-max),Math.min(WORLD_CEILING+12,origin[1]+max,c.y+u*speed));
  c.z=Math.max(origin[2]-max,Math.min(origin[2]+max,c.z+(-w*f+v*s)*speed));
}
function paintRigPick(){
  if(!rigPick)return;
  const {mode,source,corners,points}=rigPick,box=mode==='box';
  rigPickHud.hidden=false;
  rigPickStatus.title='Freecam: WASD to fly, Jump / Sneak to move vertically, Shift to boost';
  rigPickStatus.textContent=box?'Vehicle Selector · Box · '+(corners[0]?'A '+corners[0].join(', '):'A unset')+' / '+(corners[1]?'B '+corners[1].join(', '):'B unset'):
    'Vehicle Selector · Individual · '+points.size+' selected (+ Core if not selected)';
  rigPickButtons.get('mode').textContent='R • '+(box?'Box':'Individual');
  rigPickButtons.get('source').textContent='V • '+(source==='aim'?'Aim':'Position');
  rigPickButtons.get('a').textContent=box?'LMB • A':'LMB • Toggle';
  rigPickButtons.get('b').textContent=box?'RMB • B':'RMB • Remove';
  rigPickGuide=null;
}
function rigPickAction(action){
  const pick=rigPick;if(!pick)return;
  if(action==='cancel'){closeRigPick();return;}
  if(action==='mode'){pick.mode=pick.mode==='box'?'pick':'box';paintRigPick();return;}
  if(action==='source'){pick.source=pick.source==='aim'?'position':'aim';paintRigPick();return;}
  if(action==='clear'){pick.corners=[];pick.points.clear();paintRigPick();return;}
  if(action==='save'){
    const data=[pick.mode,pick.mode==='box'?pick.corners.slice():[...pick.points.values()]];
    if(!vehicleCore(rigRead(...pick.origin))){closeRigPick();showToast('This Core is gone.');return;}
    if(!selectionPlan(pick.origin,data,validRoomCell)){showToast('Select both corners or at least one block first.');return;}
    rememberRigSelection(pick.origin,data);closeRigPick();
    showToast('Selection saved. Sneak + Use Core to assemble.');return;
  }
  const p=rigPickPoint();
  if(!p){showToast('No block in reach. Press V to use the freecam position.');return;}
  if(pick.mode==='box')pick.corners[action==='a'?0:1]=p;
  else{
    const key=platformKey(...p);
    if(pick.points.has(key))pick.points.delete(key);
    else if(action==='a'){
      const id=rigRead(...p);
      if(!id||BLOCK_BY_ID.get(id)?.fluid||isReplaceableCover(id)||isVehicleHome(id)){showToast('Select a placed vehicle block.');return;}
      if(pick.points.size>=MAX_VEHICLE_BLOCKS-1){showToast('Vehicle block limit reached.');return;}
      pick.points.set(key,p);
    }
  }
  paintRigPick();
}
const vehiclePreviewDialog=document.querySelector('#vehicle-preview'),vehiclePreviewButton=document.querySelector('#vehicle-preview-launch');
let previewWantsPointer=false;
const vehiclePreview=makeVehiclePreview(vehiclePreviewDialog,{
  sources(){
    const built=[128,512,1024,2048,4096].map(size=>({name:'Airship · '+size.toLocaleString()+' blocks',rows:airshipPreset(size).rows}));
    if(platformDemo?.assembled)built.unshift({name:'Current vehicle',rows:[...platformDemo.blocks.values()].map(b=>[b.x,b.y,b.z,b.id])});
    return built;
  },
  color:(id,face)=>vistaFaceColor(id,face,null,[.45,.58,.63]),
  bounds:(id)=>rigCellArt(id)?.bounds,
  onClose(){
    pressed.clear();touch?.sync();
    if(started&&!isDead()&&!liveWorldMenu()&&ui.pause.hidden){
      playing=true;canvas.focus({preventScroll:true});
      if(previewWantsPointer)requestPointer();
    }
    previewWantsPointer=false;
  },
});
function openVehiclePreview(){
  if(!started||isDead()||rigPick||vehiclePreviewDialog.open)return false;
  previewWantsPointer=document.pointerLockElement===canvas||chatRelock;
  if(gameChat?.isOpen){chatRelock=false;gameChat.hide();}
  pressed.clear();stopMining();playing=false;
  vehiclePreview.open();
  if(document.pointerLockElement===canvas)document.exitPointerLock();
  touch?.sync();return true;
}
vehiclePreviewButton.addEventListener('click',openVehiclePreview);
let portalTestReturn=null;
function runPortalTestCommand(line){
  const response=(en,th,kind='system')=>[{kind,text:portalThai()?th:en}];
  const error=(en,th)=>response(en,th,'error');
  const args=line.trim().toLowerCase().split(/\s+/);
  const raw=args[0]==='/warptest'?args.slice(1):args[1]==='back'?args.slice(1):args.slice(2);
  if(raw.length>1||raw[0]&&!['pair','multi','random','back'].includes(raw[0]))
    return error('Use /warptest, /warptest pair, /warptest random, or /portal back.','ใช้ /warptest, /warptest pair, /warptest random หรือ /portal back');
  if(!localPortals()||mode!=='creative'||debugFlight||rigPick||isDead()||platformDemo?.pilot||pendingCoreWarp||personalWarpJob)
    return error('Use in offline Creative while not piloting or warping.','ใช้ใน Creative แบบเล่นคนเดียว และต้องไม่ได้กำลังขับหรือวาป');
  const key=worldKey();
  const move=(feet,yaw,pitch=0,fly=false)=>{
    const [x,y,z]=feet;
    putPlatformRider(x,y,z);Object.assign(player,{yaw,facingYaw:yaw,pitch,headYaw:0,headPitch:pitch});
    creativeFlying=fly;if(fly)player.grounded=false;
    updateChunkWindow();updateTarget();savePosition();
  };
  if(raw[0]==='back'){
    if(portalTestReturn?.key!==key)return error('No return point for this session.','ยังไม่มีจุดวาปกลับในเซสชันนี้');
    const {feet,yaw,pitch,fly}=portalTestReturn,[x,y,z]=feet;
    for(let dy=0;dy<=3;dy++)if(inBuildRange(Math.floor(y+dy))&&!playerCollides(x,y+dy,z,PLAYER_HEIGHT)){
      move([x,y+dy,z],yaw,pitch,fly);portalTestReturn=null;
      return response('Returned to where you started.','วาปกลับจุดก่อนเข้าฉากทดสอบแล้ว');
    }
    return error('Your return point is blocked. Nothing moved.','จุดเดิมมีบล็อกขวาง ยังไม่ได้วาป');
  }
  const random=raw[0]==='random',count=random||raw[0]==='pair'?1:4,demoKey=key+'.portalTest.v1.'+(random?'random':count);
  let demo=null;
  try{demo=JSON.parse(gameStorage.getItem(demoKey)||'null');}catch{}
  const savedGates=validPortalRows(demo?.gates)&&demo.gates.length===count*2?demo.gates:null;
  const oldRows=portalIndex.rows();
  const read=(x,y,z)=>world.getMeshType(x,y,z);
  const matches=savedGates?.every(row=>{
    const p=portalGeometry(row),a=[...portalIndex.nearby(p.x,p.z,1)].find(q=>q.id===p.id&&q.code===p.code);
    return !!a&&!!portalIndex.next(a);
  });
  const usableFeet=Array.isArray(demo?.feet)&&demo.feet.length===3&&demo.feet.every(Number.isFinite)&&
    validRoomCell(...demo.feet.map(Math.floor))&&!!read(Math.floor(demo.feet[0]),Math.floor(demo.feet[1]-.01),Math.floor(demo.feet[2]));
  let feet=!random&&matches&&usableFeet&&!playerCollides(...demo.feet,PLAYER_HEIGHT)?demo.feet:null,createdPlan=null;
  if(!feet){
    const codes=choosePortalTestCodes(oldRows.map(r=>r[6]),count);
    if(!codes)return error('No free portal codes in this world.','ไม่มีรหัสประตูว่างในโลกนี้');
    const atX=Math.floor(player.x/64)*64,atZ=Math.floor(player.z/64)*64;
    let plan=null;
    for(const [dx,dz] of [[96,96],[-96,96],[96,-96],[-96,-96],[192,192]]){
      const sites=portalTestSites(atX+dx,atZ+dz,count,random?Math.random:null);
      if(sites.some(s=>!validRoomCell(s.x-s.xr,1,s.z+s.z0)||!validRoomCell(s.x+s.xr,1,s.z+s.z1)))continue;
      for(const s of sites){
        let peak=1;
        for(let x=s.x-s.xr;x<=s.x+s.xr;x++)for(let z=s.z+s.z0;z<=s.z+s.z1;z++)peak=Math.max(peak,world.getTop(x,z,Boolean));
        s.y=peak+2;
      }
      if(sites.some(s=>!inBuildRange(s.y+5)))continue;
      const attempt=portalTestPlan(sites,codes);
      if(canPlacePortalTest(attempt,(x,y,z)=>world.getEdit(x,y,z)||read(x,y,z))){plan=attempt;break;}
    }
    if(!plan)return error('No clear area for the course. Move farther from the world edge or to open terrain.','ไม่พบพื้นที่ว่างสำหรับฉากทดสอบ ลองขยับออกจากขอบโลกหรือไปพื้นที่โล่ง');
    const oldPortal=gameStorage.getItem(portalSlot()),oldDemo=gameStorage.getItem(demoKey);
    const written=[];
    try{
      for(const r of plan.changes){if(world.edit(...r)===false)throw Error('edit');written.push(r);}
      const created=plan.gates.map(row=>portalIndex.register(portalGeometry(row)));
      if(!created.every(p=>p&&portalIndex.next(p)))throw Error('link');
      gameStorage.setItem(portalSlot(),JSON.stringify(portalIndex.rows()));
      gameStorage.setItem(demoKey,JSON.stringify({gates:plan.gates,feet:plan.feet}));
      if(!saveWorld(false))throw Error('save');
    }catch{
      for(const [x,y,z] of written)world.edit(x,y,z,null);
      portalIndex.load(oldRows);
      for(const [k,v] of [[portalSlot(),oldPortal],[demoKey,oldDemo]])try{if(v===null)gameStorage.removeItem(k);else gameStorage.setItem(k,v);}catch{}
      return error('Could not save the test course. You were not moved.','บันทึกฉากทดสอบไม่ได้ ยังไม่ได้วาป');
    }
    feet=plan.feet;createdPlan=plan;
  }
  if(portalTestReturn?.key!==key)portalTestReturn={key,feet:[player.x,player.y,player.z],yaw:player.yaw,pitch:player.pitch,fly:creativeFlying};
  move(feet,0);
  if(random){
    const [a,b]=createdPlan.gates,d=Math.round(Math.hypot(a[0]-b[0],a[2]-b[2]));
    return response('Random portal pair: '+d+' blocks apart. Destination X '+b[0]+', Z '+b[2]+'. /portal back returns you.',
      'สุ่มประตู 1 คู่ ห่างกัน '+d+' บล็อก ปลายทาง X '+b[0]+' Z '+b[2]+' ใช้ /portal back เพื่อกลับ');
  }
  return count===1?response('Warped to one linked portal pair. /portal back returns you.','วาปมาที่ประตูทดสอบ 1 คู่แล้ว ใช้ /portal back เพื่อกลับ'):
    response('Warped to four linked test gates. Compare the three live views and walk through any gate. /portal back returns you.',
      'วาปมาที่ประตูทดสอบ 4 บานที่เชื่อมครบแล้ว ลองดูภาพสดสามบานหรือเดินเข้าได้เลย ใช้ /portal back เพื่อกลับ');
}
function runRigPreset(line){
  const reply=(text,kind='system')=>[{kind,text}];
  const preset=airshipPreset(Number(/^\/rigpreset\s+(128|512|1024|2048|4096)\s*$/i.exec(line)?.[1]));
  if(!preset)return reply('Usage: /rigpreset 128 | 512 | 1024 | 2048 | 4096','error');
  if(!started||mode!=='creative'||roomWorld&&!roomWorld.isHost||debugFlight||rigPick||platformDemo) return reply('Use in Creative as the host or offline, with no active vehicle.','error');
  const ox=Math.floor(player.x+Math.sin(player.yaw)*15),oz=Math.floor(player.z-Math.cos(player.yaw)*15),[a,b]=preset.corners;
  if(!validRoomCell(ox+a[0],1,oz+a[2])||!validRoomCell(ox+b[0],1,oz+b[2]))return reply('Move away from the world edge.','error');
  for(let x=chunkCoord(ox+a[0]);x<=chunkCoord(ox+b[0]);x++)for(let z=chunkCoord(oz+a[2]);z<=chunkCoord(oz+b[2]);z++)world.ensure(x,z);
  let high=1;
  for(let x=ox+a[0];x<=ox+b[0];x++)for(let z=oz+a[2];z<=oz+b[2];z++)high=Math.max(high,world.getTop(x,z));
  let y=Math.max(Math.floor(player.y)+3,high+4-a[1]),rows=null;
  for(;y<=WORLD_CEILING-3;y++){
    const candidate=preset.rows.map(([x,dy,z,id])=>[ox+x,y+dy,oz+z,id]);
    if(candidate.every(([x,h,z])=>!getBlock(x,h,z))&&[1,2,3].every(h=>!getBlock(ox,y+h,oz))){rows=candidate;break;}
  }
  if(!rows)return reply('No clear space above this area. Move to lower/open terrain.','error');
  if(roomWorld&&!roomWorld.vehicleSupported(rows.length))return reply('Refresh all players before using this preset.','error');
  if(roomWorld&&roomEditKeys.size+rows.filter(r=>!roomEditKeys.has(platformKey(...r.slice(0,3)))).length>ROOM_EDIT_LIMIT-12)return reply('Not enough room in the online world-edit limit.','error');
  const origin=[ox,y,oz],before=rows.map(([x,h,z])=>[x,h,z,world.getEdit(x,h,z)?.type??null]);
  const edits=writeRigWorld(rows);
  if(roomWorld){
    roomCoreAccess.change(roomWorld.member,roomWorld.name,...origin,null,'rig_core_mk3',true);publishRigWorld(edits);
  }else if(!saveWorld(false)){
    writeRigWorld(before);return reply('Browser storage is full. Preset was not kept.','error');
  }
  rememberRigSelection(origin,['box',preset.corners.map(p=>p.map((n,i)=>n+origin[i]))]);
  putPlatformRider(ox+.5,y+1.003,oz+.78);player.yaw=player.facingYaw=0;player.pitch=-1.48;updateChunkWindow();updateTarget();
  return reply('Airship preset: '+rows.length+' blocks. Core under your feet. Sneak + Use to assemble; Helm is two blocks forward.');
}
function useRigCore(target){
  const v=target.platform;
  if(roomWorld){
    const sneak=pressed.has('KeyC')||touch?.sneaking;
    const origin=v?[target.cell.x,target.cell.y,target.cell.z]:[target.x,target.y,target.z];
    if(sneak){const cmd=v?'dock':'assemble', selection=v?null:readRigSelection(origin);
      const packet=v||!selection?[cmd,...origin]:[cmd,...origin,packSelection(origin,selection)];
      if(roomWorld.isHost)roomRigCommand({...player,id:roomWorld.member},packet);
      else if(!roomWorld.vehicleAction(packet))showToast('Connection to the host is not ready.');
      return;
    }
    if(v)return;
    if(readRigSelection(origin)){rigGuide=rigGuide?.origin?.join(',')===origin.join(',')?null:{origin};return;}
    if(roomWorld.isHost)showToast(roomCoreAccess.manage(roomWorld.member,origin,'list','',roomWorld.members()));
    else if(!roomWorld.edit(['coreAccess',...origin,'list',''],mode==='survival'?++survivalEditSeq:undefined))showToast('Connection to the host is not ready.');
    return;
  }
  const origin=v?null:[target.x,target.y,target.z];
  if(!pressed.has('KeyC')&&!touch?.sneaking){
    const same=v?rigGuide?.vehicle===v:!!rigGuide?.origin&&platformKey(...rigGuide.origin)===platformKey(...origin);
    rigGuide=same?null:v?{vehicle:v}:{origin};
    showToast(same?'Vehicle selection hidden.':v?'Sneak + Use Core to dock.':'Use the Vehicle Selector to select blocks; Sneak + Use to assemble.');
    return;
  }
  try{
    if(v){showToast(dockRig());}
    else showToast(activateRig(origin));
  }catch(e){showToast(e.message);}
}
function drawRigIssue(projection,view,ox,oz){
  if(!rigIssue||!rigIssueBuffer||!started||!hudVisible)return;
  if(performance.now()>rigIssue.until){rigIssue=null;return;}
  const cells=rigIssue.cells.filter(p=>getBlock(p.x,p.y,p.z)?.type===p.type);
  if(!cells.length)return;
  const key=ox+'/'+oz+'/'+cells.map(p=>platformKey(p.x,p.y,p.z)).join(';');
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,rigIssueBuffer);
  if(rigIssueDrawKey!==key){gl.bufferData(gl.ARRAY_BUFFER,oreWireVertices(cells.map(p=>[p.x,p.y,p.z]),ox,oz),gl.DYNAMIC_DRAW);rigIssueDrawKey=key;}
  const a=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),1,.24,.14);
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),1);
  const depth=gl.isEnabled(gl.DEPTH_TEST);gl.disable(gl.DEPTH_TEST);
  gl.drawArrays(gl.LINES,0,cells.length*24);
  if(depth)gl.enable(gl.DEPTH_TEST);
}
const boxWire=(a,b=a)=>[a.map(n=>n-.009),b.map(n=>n+1.009)];
function selectionWire(mode,points,origin){
  const local=p=>p.map((n,i)=>n-origin[i]);
  if(mode==='box'){
    if(!points[0]&&!points[1])return null;
    if(points[0]&&points[1])return wireBoxes([boxWire(...selectionBox(local(points[0]),local(points[1])))]);
    return wireBoxes([boxWire(local(points[0]??points[1]))]);
  }
  return selectionEdges(points.map(local));
}
function reviewRigSurface(origin,mode,points,vehicle=null){
  const full=(id)=>(BLOCK_BY_ID.has(id)&&!BLOCK_BY_ID.get(id).partial&&!BLOCK_BY_ID.get(id).plant
    &&!BLOCK_BY_ID.get(id).cutout&&!BLOCK_BY_ID.get(id).fluid&&!isReplaceableCover(id)&&id!=='bedrock'
    &&!isVehicleHome(id)&&(!customAssetModels.get(id)?.world||customAssetModels.get(id).fullCube)
    &&!BLOCK_BY_ID.get(id).waterlogged);
  if(vehicle)return selectionSurface([...vehicle.blocks.values()].filter(b=>full(b.id)&&b.solid&&
    b.bounds?.every((n,i)=>n===Number(i>=3))).map(b=>[b.x,b.y,b.z]));
  const [a,b]=mode==='box'&&points[0]&&points[1]?selectionBox(points[0],points[1]):[null,null];
  const rows=mode==='box'?(a?world.serialize().filter(p=>[0,1,2].every(i=>p[i]>=a[i]&&p[i]<=b[i])):[]):
    points.map(p=>[...p,rigRead(...p)]);
  return selectionSurface(rows.filter(p=>full(p[3])).map(p=>p.slice(0,3).map((n,i)=>n-origin[i])));
}
function currentRigGuide(){
  if(!rigGuide)return null;
  const {vehicle,origin}=rigGuide;
  if(vehicle?(vehicle!==platformDemo):!vehicleCore(rigRead(...origin))){rigGuide=null;return null;}
  if(!rigGuide.lines||vehicle&&rigGuide.layout!==vehicle.collisionIndex){
    const selection=origin&&readRigSelection(origin);
    rigGuide.layout=vehicle?.collisionIndex;
    rigGuide.lines=vehicle?selectionEdges([...vehicle.blocks.values()].map(b=>[b.x,b.y,b.z])):
      selection?selectionWire(...selection,origin):wireBoxes([boxWire([0,0,0])]);
    rigGuide.faces=vehicle?reviewRigSurface(null,null,null,vehicle):selection?reviewRigSurface(origin,...selection):null;
  }
  return rigGuide;
}
function drawRigGuide(projection,view,ox,oz){
  if(!started||!hudVisible||!rigSelectionHighlight)return;
  if(!rigPick){drawRigWire(currentRigGuide(),projection,view,ox,oz);return;}
  if(!playing||liveWorldMenu())return;
  const {origin,mode,corners,points}=rigPick,p=rigPickPoint(),key=p?.join(',');
  if(rigPickHover?.key!==key)rigPickHover=p?{key,origin:p,lines:wireBoxes([boxWire([0,0,0])]),color:[1,.81,.17]}:null;
  if(!rigPickGuide||rigPickGuide.preview!==(mode==='box'&&Boolean(corners[0]&&!corners[1])?key:undefined)){
    const preview=mode==='box'&&corners[0]&&!corners[1]?key:undefined;
    const selected=mode==='box'?(preview?[corners[0],p]:corners):[...points.values()];
    rigPickGuide={origin,preview,lines:selectionWire(mode,selected,origin),
      faces:preview?null:reviewRigSurface(origin,mode,selected)};
  }
  drawRigWire(rigPickGuide,projection,view,ox,oz);
  drawRigWire(rigPickHover,projection,view,ox,oz,true);
}
function drawRigWire(guide,projection,view,ox,oz,hover=false){
  if(!guide?.lines?.length)return;
  const {vehicle,origin,lines,faces,color}=guide;
  const world=vehicle?(x,y,z)=>vehicleOrigin(vehicle,x,y,z):(x,y,z)=>[origin[0]+x,origin[1]+y,origin[2]+z];
  const p0=world(0,0,0),basis=[world(1,0,0),world(0,1,0),world(0,0,1)];
  const localView=new Float32Array(16);
  for(let i=0;i<4;i++){
    for(let axis=0;axis<3;axis++){
      const p=basis[axis];
      localView[axis*4+i]=view[i]*(p[0]-p0[0])+view[4+i]*(p[1]-p0[1])+view[8+i]*(p[2]-p0[2]);
    }
    localView[12+i]=view[i]*(p0[0]-ox)+view[4+i]*p0[1]+view[8+i]*(p0[2]-oz)+view[12+i];
  }
  // A tiny view-space bias keeps outlines on their own visible surface
  // without overriding the scene depth (unlike the former x-ray overlay).
  localView[14]+=.012;
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
  rigSelectionHighlight(lines,faces,projection,localView,color??[.26,.89,1],[w,h],
    w/Math.max(1,canvas.clientWidth||w),reducedDamageMotion.matches?0:(performance.now()%25000)/1000,hover);
}
const wheelDialog=document.querySelector('#wheel-setup');
let wheelSetupTarget=null;
const wheelWire=(sides,axle,radius)=>{
  const points=(x,k)=>{const a=(k+.5)*2*Math.PI/sides;
    return [x,radius*Math.cos(a),radius*Math.sin(a)];};
  const rows=[];
  for(let k=0;k<sides;k++){
    for(const x of [-axle,axle])rows.push(points(x,k),points(x,k+1));
    rows.push(points(-axle,k),points(axle,k));
  }
  return rows;
};
const wheelOutlineBox=wheelWire(4,.5,Math.SQRT1_2),wheelOutlineTire=wheelWire(8,.53,1/Math.cos(Math.PI/8));
function drawWheelPreview(projection,view,ox,oz){
  const t=wheelSetupTarget;
  if(!wheelDialog.open||!t?.preview||!outlineBuffer)return;
  const positions=[];
  drawVehicle(t.preview,ox,oz,(id,m)=>{
    for(const [a,b,c] of id===RIG_TIRE_MESH?wheelOutlineTire:wheelOutlineBox)
      for(let i=0;i<3;i++)positions.push(m[12+i]+m[i]*a+m[4+i]*b+m[8+i]*c);
  });
  gl.useProgram(lineProgram);gl.bindBuffer(gl.ARRAY_BUFFER,outlineBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.DYNAMIC_DRAW);
  const at=gl.getAttribLocation(lineProgram,'aPosition');
  gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,3,gl.FLOAT,false,0,0);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uProjection'),false,projection);
  gl.uniformMatrix4fv(gl.getUniformLocation(lineProgram,'uView'),false,view);
  gl.uniform3f(gl.getUniformLocation(lineProgram,'uOutlineColor'),...(t.blocked?[1,.39,.32]:[.23,.95,1]));
  gl.uniform1f(gl.getUniformLocation(lineProgram,'uOutlineAlpha'),.88);
  const depth=gl.isEnabled(gl.DEPTH_TEST);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  gl.lineWidth(1);gl.drawArrays(gl.LINES,0,positions.length/3);
  gl.disableVertexAttribArray(at);gl.disable(gl.BLEND);if(depth)gl.enable(gl.DEPTH_TEST);
}
// Only lift away from a supporting surface. Another wheel, the player's
// headroom, a wall or an unloaded chunk must never be resolved by teleporting.
function wheelResizeFloorContact(pose,hit){
  const b=hit.block,part=hit.part;
  if(!b||!part||rigTreeBlock(b.id)||solidBlock(getBlock(b.x,b.y+1,b.z)))return false;
  const box=vehicleBox(pose,part),top=b.y+1;
  return hit.normal?.[1]>.52||Boolean(part.tireBounds)&&top<=(box[1]+box[4])*.5+.001;
}
function wheelResizePose(rig,proposed,baseRise,riding,height){
  const headClear=(pose,lift)=>!(riding&&terrainPlayerCollides(player.x,player.y+lift,player.z,height))
    &&!vehicleCollides(pose,rigRiderBox(player.x,player.y+(riding?lift:0),player.z,height));
  const maxRise=Math.max(0,baseRise)+2;
  const floorOnly=(pose,hit)=>!helmPowered(rig)&&wheelResizeFloorContact(pose,hit);
  let rise=baseRise;
  for(let i=0;i<=44&&rise<=maxRise+.0001;i++,rise=baseRise+i*.05){
    proposed.y=rig.y+rise;
    const hit={resize:true};
    if(rigTerrainBlocked(proposed,null,hit)){
      if(floorOnly(proposed,hit))continue;
      return null;
    }
    if(!headClear(proposed,rise))return null;
    // When the new tire can fit only higher up, the original vehicle must
    // also have a clear vertical path to the proposed pose.
    for(let step=.125;rise>0&&step<=rise+.125;step+=.125){
      const lift=Math.min(step,rise),pose={...rig,y:rig.y+lift},pathHit={resize:true};
      if(rigTerrainBlocked(pose,null,pathHit)&&!floorOnly(pose,pathHit)||!headClear(pose,lift))return null;
      if(lift===rise)break;
    }
    return rise;
  }
  return null;
}
function updateWheelPreview(){
  const t=wheelSetupTarget;if(!t)return;
  const {rig,point,id,dir}=t;
  const mount=wheelDialog.querySelector('[name=mount]').value;
  const size=Number(wheelDialog.querySelector('[name=size]').value);
  const input=wheelDialog.querySelector('[name=travel]');
  input.max=String(MAX_WHEEL_TRAVEL);
  const stroke=wheelTravel(input.valueAsNumber),valid=input.validity.valid&&input.value!=='';
  const next=configuredWheel(orientRigPart(id,dir),mount,size,stroke);
  const riding=rig&&rigOnDeck(rig,player),height=player.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT;
  let proposed=null,rise=0,problem='';
  const localBounds=w=>(w.tireBounds??w.bounds).map((n,i)=>n+[w.x,w.y,w.z][i%3]);
  if(rig&&next!==id){
    const rows=[...rig.blocks.values()].map(b=>[b.x,b.y,b.z,platformKey(b.x,b.y,b.z)===platformKey(...point)?next:b.id]);
    proposed=createVehicle([rig.x,rig.y,rig.z],rows,rig.hull,rig.core,rigCellArt);
    rise=roadRideLift(proposed)-roadRideLift(rig);
    Object.assign(proposed,{y:rig.y+rise,yaw:rig.yaw,pitch:rig.pitch,roll:rig.roll});
    const wheel=proposed.blocks.get(platformKey(...point));
    const tire=localBounds(wheel);
    if(mount==='side'&&[...proposed.blocks.values()].some(c=>c.solid&&c!==wheel&&boxOverlap(tire,localBounds(c))))
      problem='Tire overlaps the frame or another wheel. Rotate or spread the axles.';
    else{
      const adjusted=wheelResizePose(rig,proposed,rise,riding,height);
      if(adjusted===null)problem='No safe room to raise the vehicle. Check the wall or headroom.';
      else rise=adjusted;
    }
  }
  const preview=createVehicle(rig?[rig.x,rig.y+rise,rig.z]:point,
    [[...(rig?point:[0,0,0]),next]],[[0,0,0]],rig?.core??orientRigPart('rig_core',dir),rigCellArt);
  if(rig){
    Object.assign(preview,{yaw:rig.yaw,pitch:rig.pitch,roll:rig.roll,wheelSteer:rig.wheelSteer});
    const old=rig.blocks.get(platformKey(...point));
    if(old){preview.wheels[0].spin=old.spin;preview.wheels[0].suspension=0;}
    if(rig.frontWheels.has(old))preview.frontWheels.add(preview.wheels[0]);
  }else preview.y+=roadRideLift(preview);
  const blocked=!valid||!!problem;
  Object.assign(t,{next,preview,blocked,rise,riding});
  wheelDialog.querySelector('[data-wheel-rotate]').disabled=mount!=='side';
  wheelDialog.querySelector('[value=apply]').disabled=blocked;
  wheelDialog.querySelector('[data-wheel-status]').textContent=!valid?'Enter 0 to 2 blocks in steps of 0.1.':problem||
    (rise>.005?'Raises the vehicle '+rise.toFixed(2)+' blocks.':
      mount==='side'?['Axle +X','Axle +Z','Axle -X','Axle -Z'][dir]:'Centered beneath mount');
}
function rotateWheelPreview(step=1){
  if(!wheelSetupTarget||wheelDialog.querySelector('[data-wheel-rotate]').disabled)return;
  wheelSetupTarget.dir=(wheelSetupTarget.dir+step+4)%4;updateWheelPreview();
}
function openWheelSetup(target){
  const rig=target.platform??null;
  const cell=target.cell??target,point=[cell.x,cell.y,cell.z];
  const id=rig?cell.id:getBlock(...point)?.type;
  if(rigPart(id)!==RIG_WHEEL||roomWorld||wheelDialog.open)return;
  if(rig&&(rig.pilot||rig.groundFall||rig.speed>.12)){showToast('Stop the vehicle before adjusting a wheel.');return;}
  wheelSetupTarget={rig,point,id,dir:rigFacing(id),relock:document.pointerLockElement===canvas};
  const {mount,size,travel}=wheelConfig(id);
  wheelDialog.querySelector('[name=travel]').value=String(travel);
  wheelDialog.querySelector('[name=mount]').value=mount;
  wheelDialog.querySelector('[name=size]').value=String(size);
  pressed.clear();stopMining();updateWheelPreview();wheelDialog.showModal();
  if(wheelSetupTarget.relock)document.exitPointerLock();
}
function closeWheelSetup(){
  const relock=wheelSetupTarget?.relock;
  wheelSetupTarget=null;wheelDialog.close();pressed.clear();touch?.sync();
  if(!started||isDead()||liveWorldMenu())return;
  playing=true;canvas.focus({preventScroll:true});
  // Request from the trusted Apply/Cancel event, not the asynchronous close event.
  if(relock&&document.pointerLockElement!==canvas)requestPointer();
}
wheelDialog?.addEventListener('change',updateWheelPreview);
wheelDialog?.querySelector('[name=travel]').addEventListener('input',updateWheelPreview);
wheelDialog?.querySelector('[data-wheel-rotate]').addEventListener('click',()=>rotateWheelPreview());
wheelDialog?.addEventListener('cancel',event=>{event.preventDefault();closeWheelSetup();});
wheelDialog?.addEventListener('submit',event=>{
  event.preventDefault();
  const t=wheelSetupTarget;
  if(event.submitter?.value==='cancel'||!t){closeWheelSetup();return;}
  const {rig,point,id}=t;
  const old=rig?.blocks.get(platformKey(...point));
  if(rig?(rig!==platformDemo||rig.pilot||rig.speed>.12||rig.groundFall||old?.id!==id):getBlock(...point)?.type!==id){
    closeWheelSetup();return;
  }
  updateWheelPreview();
  if(t.blocked)return;
  if(t.next!==id){
    if(rig){
      const shape={...rigCellArt(t.next),spin:old.spin,suspension:0,suspensionSpeed:0};
      rig.y+=t.rise;if(Number.isFinite(rig.wheelFloor))rig.wheelFloor+=t.rise;
      if(t.riding)player.y+=t.rise;
      insertVehicleCell(rig,...point,t.next,shape);queueSave(false);
    }else setEditedBlock(...point,t.next);
  }
  closeWheelSetup();updateTarget();
});
wheelDialog?.addEventListener('close',()=>{if(!wheelDialog.open)wheelSetupTarget=null;});
function useMarineHatch(v,b,side){
  if(v.pilot){showToast('Leave the Helm before using the hatch.');return false;}
  if(performance.now()-lastHatchTransfer<350)return false;
  const closed={x:b.x,y:b.y,z:b.z,...rigCellArt(b.id,true)},closedBox=vehicleBox(v,closed);
  const plan=height=>planVehicleHatchTransfer(v,b,targetEye(),height,side,
    (feet,dry)=>{
      const [x,y,z]=feet,base=rigSafeFooting(v,x,y,z,height,.36);
      const floor=base??y;
      if(floor<1||floor+height>WORLD_CEILING+1||!world.loaded(x,z)||playerCollides(x,floor,z,height)||
        vehicleCellOverlaps(v,closed,rigRiderBox(x,floor,z,height),closedBox)||
        world.lavaSurface(Math.floor(x),Math.floor(floor),Math.floor(z))||dry&&waterAt(x,floor+(height===PLAYER_HEIGHT?EYE_HEIGHT:SNEAK_EYE),z))return null;
      return {feet:[x,floor,z],grounded:base!==null||terrainPlayerCollides(x,floor-.035,z,.037)};
    },
    (a,b)=>{
      const delta=b.map((n,i)=>n-a[i]),reach=Math.hypot(...delta);
      if(reach<.02)return true;
      const d=delta.map(n=>n/reach);
      return vehicleCameraClearance(v,a,d,reach,0)>=reach&&
        cameraClearance(a,d,reach,0,(x,y,z)=>cameraBoundsAt(x,y,z,true))>=reach;
    });
  const standing=plan(PLAYER_HEIGHT),arrival=standing??plan(SNEAK_HEIGHT);
  if(!arrival){showToast('No clear space on the other side of this hatch.');return false;}
  lastHatchTransfer=performance.now();putPlatformRider(...arrival.feet);player.grounded=arrival.grounded;
  if(!standing){player.sneaking=true;player.eyeHeight=SNEAK_EYE;}
  vitals.resetFall();savePosition();queueSave(false);updateTarget();
  return true;
}
function rigUse(target){
  const v=target.platform,b=target.cell,pos=[b.x,b.y,b.z],read=(...q)=>vehicleCellType(v,...q),type=stationItem(b.id);
  const sneak=farmSneak(),id=emptyHand?null:selectedItem();
  if(roomWorld){
    if(vehicleCore(b.id)){useRigCore(target);return;}
    if(type===RIG_HELM){
      if(!roomWorld.isHost){if(!leaveRigHelm())roomWorld.vehicleAction(['mount',...pos]);return;}
      if(v.netPilot){showToast('The Helm is already in use.');return;}
      if(!leaveRigHelm())mountRigHelm(v,b);return;
    }
    if(!sneak&&v.roomRevision&&(type==='chest'||type==='furnace')){
      if(!roomWorld.isHost){openGuestStation(target,type);return;}
    }else if(roomWorld.isHost&&sneak&&id&&v.roomRevision&&roomWorld.repairSupported()){
      patchRoomHull(v,target,id);return;
    }else{showToast('The host can patch a damaged hull with Sneak + Use.');return;}
  }
  // Fit a vent flush without briefly opening the pressure hull.
  if(sneak&&id===RIG_AIR&&target.normal&&b.airtight&&!b.locked&&!isRigPart(b.id)&&!b.waterPane&&
      !b.airDoor&&!hatchInfo(b.id)&&!['chest','furnace','crafting_table'].includes(type)&&
      b.bounds.every((n,i)=>n===Number(i>=3))){
    if(v.repair.size>=MAX_VEHICLE_BLOCKS*2&&!v.repair.has(platformKey(...pos))){showToast('Repair log full. Return to Vehicle Home.');return;}
    const temporary=v.repair.has(platformKey(...pos)),displaced=repairRefund(b.id);
    if(mode==='survival'&&!spendFromHand(selectedSlot,id))return;
    noteRepairCell(v.repair,pos,b.id);
    const vent=orientedAirVent(...target.normal);
    insertVehicleCell(v,...pos,vent,rigCellArt(vent,v.marine));
    if(temporary&&mode==='survival'&&survival.addStack(displaced)){
      const [x,y,z]=vehicleOrigin(v,...pos.map((n,i)=>n+.5+target.normal[i]*.75));
      drops.spawn(displaced,{x,y,z,vy:1,delay:.3});saveDrops();
    }
    queueSave(false);swingMain();foley.play('place',id);updateTarget();
    return;
  }
  if(sneak&&rigPart(b.id)===RIG_WHEEL){openWheelSetup(target);return;}
  if(rigPart(b.id)===RIG_AIR&&(pressed.has('KeyC')||touch?.sneaking)){
    const id=nextVentDirection(b.id);insertVehicleCell(v,...pos,id,rigCellArt(id));queueSave(false);updateTarget();return;
  }
  const hatch=hatchInfo(b.id);
  if(hatch){useMarineHatch(v,b,target.hatchSide);return;}
  if(vehicleCore(b.id)){useRigCore(target);return;}
  if(type===RIG_HELM){
    if(helmPowered(v)&&(pressed.has('KeyC')||touch?.sneaking)){helmModeToggle(v);return;}
    if(!leaveRigHelm())mountRigHelm(v,b);
    return;
  }
  if(!sneak){
    if(isDoor(b.id)){
      const rows=toggleDoor(...pos,b.id,read);
      if(rows&&!rows.some(([x,y,z,id])=>boxOverlap(vehicleBox(v,{x,y,z,...rigCellArt(id)}),
        [player.x-PLAYER_RADIUS,player.y+.02,player.z-PLAYER_RADIUS,player.x+PLAYER_RADIUS,player.y+PLAYER_HEIGHT,player.z+PLAYER_RADIUS]))){
        for(const [x,y,z,id] of rows)insertVehicleCell(v,x,y,z,id,rigCellArt(id),false);
        refreshVehicle(v);foley.play('door',fixtureItem(b.id));queueSave(false);updateTarget();
      }return;
    }
    const key=cargoKey(...pos);
    if(type==='chest'){
      const group=chestMembers(...pos,read);
      if(group.some(([x,y,z])=>{const above=read(x,y+1,z);return above&&!isChest(above)&&rigCellArt(above).solid;})){
        showToast('Clear the block above the chest');return;
      }
      openInventory(2,null,group.length?group.map(q=>cargoKey(...q)):key,null,v,group.length?group:[pos]);return;
    }
    if(type==='furnace'){openInventory(2,key,null,null,v);return;}
    if(isRepairBench(type)){openToolRepair(pos,v);return;}
    if(type==='crafting_table'){openInventory(3,null,null,pos,v);return;}
  }
  if(roomWorld)return;
  const material=BLOCK_BY_ID.get(id),p=isReplaceableCover(b.id)?pos:target.buildCell;
  if(!p||!material||material.internal||material.fluid||id==='bedrock')return;
  if(isBuildingFixture(id)){showToast('Place this fixture on world terrain for now');return;}
  if(isVehicleHome(id)){showToast('Vehicle Home Pads belong in the ground.');return;}
  if(isRigPart(id)&&id!==RIG_AIR){showToast('Dock to modify the frame or machinery.');return;}
  const body=[player.x-PLAYER_RADIUS,player.y+.02,player.z-PLAYER_RADIUS,player.x+PLAYER_RADIUS,player.y+PLAYER_HEIGHT,player.z+PLAYER_RADIUS];
  const blocked=(x,y,z,type=id)=>{
    if(!containsCell(v,x,y,z))return 'This block is beyond the vehicle coordinate limit.';
    const existing=read(x,y,z);
    if(existing&&!isReplaceableCover(existing))return 'That space already contains a block.';
    const shape=rigCellArt(type,v.marine);
    if(shape.solid&&vehicleCellOverlaps(v,{x,y,z,...shape},body))return 'You are standing in the placement space.';
    if(rigTerrainBlocked(v,[{x,y,z,...shape,solid:true}]))return 'The placement space is blocked by the world.';
    return '';
  };
  const free=(...q)=>!blocked(...q);
  const [x,y,z]=p,below=read(x,y-1,z);
  if((material.plant||isDoorItem(id)||isBed(id)||isRepairBench(id))&&(!below||!rigCellArt(below).solid)){showToast('Needs solid support on the vehicle');return;}
  const rows=isDoorItem(id)?doorPlacement(...p,player.yaw,free,id):isBed(id)?bedPlacement(...p,player.yaw,(x,y,z)=>free(x,y,z)&&!!read(x,y-1,z)):
    isRepairBench(id)?repairBenchPlacement(...p,player.yaw-(v.yaw??0),(x,y,z)=>free(x,y,z)&&!!read(x,y-1,z)&&rigCellArt(read(x,y-1,z)).solid):
    id==='chest'?chestPlacement(...p,player.yaw,true,read):[[...p,id==='glass_block'?glassPlacement(sneak):id===RIG_AIR?orientedAirVent(...target.normal):
      id===HATCH?placeHatch(player.yaw-(v.yaw??0),target.normal[1]===-1):isWindowItem(id)?windowFacing(player.yaw-(v.yaw??0),id):orientedStation(id,player.yaw)]];
  const reason=rows?.map(q=>blocked(...q)).find(Boolean);
  if(!rows||reason||v.blocks.size+rows.length>MAX_VEHICLE_BLOCKS){
    showToast(reason||(!rows?'Not enough clear space for this block.':'Vehicle block limit reached.' ));
    return;
  }
  if(v.repair.size+rows.filter(q=>!v.repair.has(platformKey(...q.slice(0,3)))).length>MAX_VEHICLE_BLOCKS*2){showToast('Repair log full. Return to Vehicle Home.');return;}
  if(mode==='survival'&&!spendFromHand(selectedSlot,id))return;
  for(const [x,y,z,t] of rows){noteRepairCell(v.repair,[x,y,z],read(x,y,z));insertVehicleCell(v,x,y,z,t,rigCellArt(t),false);}
  refreshVehicle(v);queueSave(false);swingMain();foley.play('place',id);updateTarget();
}
function stationLoot(id,key,bag=survival,forge=furnaces){
  const type=stationItem(id);
  if(type==='chest')return bag.chestSlots(key).filter(Boolean);
  if(type==='furnace'){
    const row=forge.get(key),result=[...row.input,...row.out,row.fuelSlot].filter(Boolean);
    for(let n=row.reserve;n>0;n-=stackLimit('raw_iron'))result.push({id:'raw_iron',count:Math.min(n,stackLimit('raw_iron'))});
    return result;
  }
  return [];
}
function spillStation(id,key,at,bag=survival,forge=furnaces){
  const type=stationItem(id),items=stationLoot(id,key,bag,forge);
  if(!['chest','furnace'].includes(type))return true;
  const pos={x:at[0],y:at[1],z:at[2],vy:1,delay:.65};
  if(drops.normalCount()+items.length>MAX_WORLD_DROPS||items.some(s=>!drops.canSpawn(s,pos))){
    showToast('Pick up nearby items to make room for the spilled cargo.');return false;
  }
  if(!items.length){
    return !!(type==='chest'?bag.takeBrokenChest(key):forge.takeBrokenStation(key));
  }
  const before=JSON.stringify(drops.snapshot()),staged=items.map(item=>drops.spawn(item,pos));
  let saved=false,taken=null;
  try{
    survivalStorage.setItem(DROP_KEY,JSON.stringify(drops.snapshot()));saved=true;
    taken=type==='chest'?bag.takeBrokenChest(key):forge.takeBrokenStation(key);
  }catch{}
  if(!taken){
    for(const item of staged){const index=drops.items.indexOf(item);if(index>=0)drops.items.splice(index,1);}
    if(saved)try{survivalStorage.setItem(DROP_KEY,before);}catch{}
    dropsDirty=true;showToast('Could not save the spilled cargo.');return false;
  }
  dropsDirty=false;return true;
}
function patchRoomHull(v,target,id){
  const p=target.buildCell,model=BLOCK_BY_ID.get(id);
  if(v!==platformDemo||!p||!v.repair.has(platformKey(...p))||v.blocks.has(platformKey(...p))||!model||
     model.internal||model.fluid||model.plant||isRigPart(id)||isVehicleHome(id)||id==='bedrock'||isDoorItem(id)||isBed(id)||
     isChest(id)||stationItem(id)==='furnace'||model.partial||v.blocks.size>=MAX_VEHICLE_BLOCKS){
    showToast('Aim next to a damaged space and hold a solid building block.');return false;
  }
  const [x,y,z]=p,shape=rigCellArt(id,v.marine),cell={x,y,z,...shape};
  const actors=[player,...[...roomWorld.avatars.values()].filter(a=>performance.now()-a.at<1100)];
  if(rigTerrainBlocked(v,[{...cell,solid:true}])||actors.some(a=>vehicleCellOverlaps(v,cell,rigRiderBox(a.x,a.y+.02,a.z,a.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT)))){
    showToast('The repair space is blocked.');return false;
  }
  if(mode==='survival'&&!spendFromHand(selectedSlot,id))return false;
  insertVehicleCell(v,x,y,z,id,shape);
  syncRoomHull(v,'edit',new Map(),[[x,y,z,id]]);queueSave(false);swingMain();foley.play('place',id);updateTarget();return true;
}
function breakPlatformTarget(target){
  const v=target.platform,c=target.cell;
  if(roomWorld&&(!roomWorld.isHost||!v?.roomRevision||!roomWorld.repairSupported())){showToast('Only the host can edit the moving hull. Everyone must refresh.');return false;}
  if(v!==platformDemo||c.locked){showToast('The vehicle hull is locked');return false;}
  if(v.assembled){
    const pos=[c.x,c.y,c.z],read=(...q)=>vehicleCellType(v,...q),key=platformKey(...pos);
    const pair=(isBed(c.id)?bedPair(...pos,c.id,read):isRepairBench(c.id)?repairBenchPair(...pos,c.id,read):isDoor(c.id)?doorLink(...pos,c.id,read):null)?.partner;
    const points=pair?[pos,pair]:[pos],temporary=v.repair.has(key);
    if(roomWorld&&stationLoot(c.id,cargoKey(...pos),v.bag,v.forge).length){showToast('Empty this station before breaking it online.');return false;}
    if(v.repair.size+points.filter(p=>!v.repair.has(platformKey(...p))).length>MAX_VEHICLE_BLOCKS*2){
      showToast('Repair log full. Return to Vehicle Home.');return false;
    }
    const center=vehicleOrigin(v,c.x+.5,c.y+.5,c.z+.5);
    if(!spillStation(c.id,cargoKey(...pos),center,v.bag,v.forge))return false;
    const previousAir=v.airCells;
    for(const p of points){
      const k=platformKey(...p);noteRepairCell(v.repair,p,read(...p));v.blocks.delete(k);
      if(v.repair.get(k)?.[3]===null)v.repair.delete(k);
    }
    refreshVehicle(v);
    if(beginVehicleBreach(v,c,previousAir)){
      stepVehicleLeaks(v,0,ambientWaterAt);
      if(v.leaks.some(r=>r.wet))showToast('Hull breach! Patch the block before the cabin floods.');
    }
    queueSave(false);
    const id=inventoryBlock(c.id);
    if(mode==='survival'){
      const rule=miningRule(id,workingItem()??'');
      if(rule.wear)wearHeldTool(selectedSlot,1);
      if(temporary&&rule.drop&&isKnownItem(rule.drop)&&survival.add(rule.drop,1)){
        drops.spawn({id:rule.drop,count:1},{x:target.x+.5,y:target.y+.6,z:target.z+.5,vy:1,delay:.3});saveDrops();
      }
    }
    if(roomWorld){syncRoomHull(v,'edit',new Map(),points.map(p=>[...p,null]));roomWorld.publishBreak([center[0]-.5,center[1]-.5,center[2]-.5,c.id,[0,0,0],true]);}
    renderBlockBreak(center[0]-.5,center[1]-.5,center[2]-.5,c.id,[0,0,0],true);
    updateTarget();return true;
  }
  const key=platformKey(c.x,c.y,c.z);
  if(!spillStation(c.id,key,[target.x+.5,target.y+.55,target.z+.5],v.bag,v.forge))return false;
  if(!platformRemove(v,c.x,c.y,c.z))return false;
  if(c.id==='furnace')v.forge.remove(key);
  renderBlockBreak(target.x,target.y,target.z,c.id,[0,0,0],true);updateTarget();return true;
}
function usePlatformTarget(target){
  const v=target.platform,c=target.cell;
  if(v!==platformDemo)return;
  const key=platformKey(c.x,c.y,c.z);
  if(!player.sneaking&&!c.locked){
    if(c.id==='chest'){
      if(v.blocks.has(platformKey(c.x,c.y+1,c.z))){showToast('Clear the block above the chest to open it');return;}
      openInventory(2,null,key,null,v,[[c.x,c.y,c.z]]);return;
    }
    if(c.id==='furnace'){openInventory(2,key,null,null,v);return;}
    if(c.id==='crafting_table'){openInventory(3,null,null,null,v);return;}
  }
  const item=emptyHand?null:selectedItem();
  if(!item)return;
  const material=BLOCK_BY_ID.get(item);
  if(!material||material.internal||material.fluid||material.plant||material.partial&&item!=='chest'||isDoorItem(item)||isBed(item)){
    showToast('Use a solid single block, chest or furnace on the deck');return;
  }
  if(!target.buildCell||!platformBuildCell(...target.buildCell)){showToast('Build inside the 5 x 3 deck, up to 4 blocks high');return;}
  const [x,y,z]=target.buildCell;
  const origin=[v.x-HALF_X+x,v.y+y,v.z-HALF_Z+z];
  const bounds=worldFurnitureBounds(item)??[0,0,0,1,1,1];
  if(blockIntersectsPlayer(...origin,item)||platformBoxHitsTerrain(bounds.map((n,i)=>n+origin[i%3]))){
    showToast('Clear that space before placing a block');return;
  }
  const dir=((Math.round(player.yaw/(Math.PI/2))%4)+4)%4;
  if(!platformAdd(v,x,y,z,item,bounds,dir))return;
  handSwingStart=worldTime;handAction='place';queuedSword=null;offhandSwing=false;
  foley.play('place',item);updateTarget();
}
function nextVentDirection(id){return AIR_VENT_VARIANTS[(AIR_VENT_VARIANTS.indexOf(id)+1)%AIR_VENT_VARIANTS.length];}
function eatWildberry(hand){
  if(handAction==='eat'&&worldTime-handSwingStart<EAT_DURATION)return false;
  if(vitals.food>=MAX_FOOD-.001||!spendFromHand(hand,'wildberry')||!vitals.eat(WILDBERRY_FOOD))return false;
  stopMining();queuedSword=null;comboSword=null;swordCombo=0;
  handSwingStart=worldTime;handAction='eat';offhandSwing=hand==='offhand';
  foley.play('eat','wildberry');paintLife();return true;
}
function placeSelected(drag=false) {
  if(rigPick){rigPickAction('b');return;}
  if(debugFlight||!playing||wheelDialog?.open)return;
  if(selectedVisual()===HOOK_ITEM)return;
  if(selectedVisual()==='warp_coin'){openPersonalWarp(true);return;}
  if(selectedVisual()===RIG_SELECTOR){
    const hit=aimedBlock();
    if(hit&&!hit.platform&&vehicleCore(rigRead(hit.x,hit.y,hit.z))){
      if(pressed.has('KeyC')||touch?.sneaking)useRigCore(hit);
      else openRigPick([hit.x,hit.y,hit.z]);
      return;
    }
  }
  updateTarget();
  const remote=Boolean(currentTarget?.portal);
  // Remote right-click is building only. It never opens a station, uses an
  // anchor, activates a fixture, or starts another traversal.
  if(!remote){
  if(currentTarget&&!player.sneaking&&!currentTarget.platform&&isSign(getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type)){openSignEditor([currentTarget.x,currentTarget.y,currentTarget.z]);return;}
  if(marineHatchGate&&!currentMob&&!currentWild&&!currentDrop){rigUse(marineHatchGate);return;}
  if(currentTarget?.platform&&!currentWild){
    if(currentTarget.platform.assembled)rigUse(currentTarget);else usePlatformTarget(currentTarget);
    return;
  }
  if(currentTarget&&vehicleCore(getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type)){
    useRigCore(currentTarget);return;
  }
  const aimed=currentTarget&&!currentWild?getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type:null;
  if(aimed===PORTAL_FRAME&&farmSneak()){usePortalFrame(currentTarget);return;}
  if(isVehicleHome(aimed)){bindVehicleHome(currentTarget);return;}
  if(!roomWorld&&rigPart(aimed)===RIG_WHEEL&&farmSneak()){openWheelSetup(currentTarget);return;}
  if(!roomWorld&&rigPart(aimed)===RIG_AIR&&(pressed.has('KeyC')||touch?.sneaking)){
    setEditedBlock(currentTarget.x,currentTarget.y,currentTarget.z,nextVentDirection(aimed));updateTarget();return;
  }
  if(!roomWorld&&hatchInfo(aimed)){
    const {x,y,z}=currentTarget,cell={x:0,y:0,z:0,id:aimed,solid:true,bounds:MARINE_HATCH_BOUNDS};
    const docked={x,y,z,assembled:true,extent:MARINE_HATCH_BOUNDS,blocks:new Map([['0,0,0',cell]])};
    useMarineHatch(docked,cell);return;
  }
  if(currentWild){reactWild(currentWild.mob,'greet');return;}
  if(roomWorld&&!roomWorld.isHost){
    if(mode==='survival'){
      const station=stationItem(aimed),item=emptyHand?null:selectedItem();
      if(!player.sneaking&&station===STONECUTTER){openStonecutter([currentTarget.x,currentTarget.y,currentTarget.z]);return;}
      if(!player.sneaking&&isRepairBench(station)){openToolRepair([currentTarget.x,currentTarget.y,currentTarget.z]);return;}
      if(!player.sneaking&&station==='crafting_table'){openInventory(3,null,null,[currentTarget.x,currentTarget.y,currentTarget.z]);return;}
      if(!player.sneaking&&(station==='chest'||station==='furnace')){openGuestStation(currentTarget,station);return;}
      if(!player.sneaking&&isBed(station)){
        if(!guestStationSend(['beaconWarp','bed',[currentTarget.x,currentTarget.y,currentTarget.z]],{personalBed:true}))showToast('Could not reach the host.');return;
      }
      if(item==='wildberry'&&!isDoor(aimed)&&!isToggleFixture(aimed)&&!hatchInfo(aimed)&&vitals.food<MAX_FOOD-.001){
        eatWildberry(selectedSlot);return;
      }
    }
    if(sendRoomEdit('place')&&currentTarget){handSwingStart=worldTime;handAction='place';offhandSwing=false;queuedSword=null;roomWorld.swing('place');}return;}
  if(mode==='survival'&&!roomWorld&&currentTarget){const id=getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type;if(useArchive(currentTarget,id)||openArchiveVault(currentTarget,id)||useArray(currentTarget,id)||useRitual(currentTarget,id))return;}
  if(currentTarget&&farmAllowed()&&(skill('farm_pick')||skill('farm_sweep'))&&!farmSneak()){
    const {x,y,z,previous}=currentTarget;
    if(getBlock(x,y,z)?.type===CROPS[2]){if(harvestField(x,y,z,previous))swingMain();updateTarget();return;}
  }
  if(currentTarget&&!player.sneaking&&isToggleFixture(aimed)){changeBuildingFixture(currentTarget.x,currentTarget.y,currentTarget.z,aimed);return;}
  if(currentTarget&&!player.sneaking&&isDoor(getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type)){
    const {x,y,z}=currentTarget,type=getBlock(x,y,z)?.type;
    changeDoor(x,y,z,type,false);
    return;
  }
  if(mode==='survival'&&currentTarget&&!player.sneaking){
    const {x,y,z}=currentTarget,type=stationItem(getBlock(x,y,z)?.type);
    if(type===STONECUTTER){openStonecutter([x,y,z]);return;}
    if(isRepairBench(type)){openToolRepair([x,y,z]);return;}
    if(type==='crafting_table'){openInventory(3,null,null,[x,y,z]);return;}
    if(isBed(type)){useCamp(x,y,z);return;}
    if(type==='furnace'){openInventory(2,[x,y,z].join(','));return;}
    if(type==='chest'&&!(selectedVisual()==='chest'&&currentTarget.previous&&chestJoinFace(getBlock(x,y,z)?.type,[x,y,z],[currentTarget.previous.x,currentTarget.previous.y,currentTarget.previous.z]))){
      const members=chestMembers(x,y,z,world.getMeshType);
      if(members.length===1&&solidBlock(getBlock(x,y+1,z))&&!isChest(getBlock(x,y+1,z)?.type)){showToast('Clear the block above the chest to open it');return;}
      openInventory(2,null,members.map(p=>p.join(',')),null,null,members);return;
    }
  }
  }
  const yaw=remote?currentTarget.portalYaw:player.yaw;
  const choices=[[emptyHand?null:selectedItem(),selectedSlot]];
  if(mode==='survival')choices.push([offhandItem(),'offhand']);
  for(const [item,hand] of choices){
    if(!item)continue;
    const swing=()=>{handSwingStart=worldTime;handAction='place';queuedSword=null;offhandSwing=hand==='offhand';roomWorld?.swing('place');};
    if(!remote&&item==='torch'&&currentTarget&&!player.sneaking){
      const lamp=cityLampTarget(currentTarget.x,currentTarget.y,currentTarget.z,world.getMeshType);
      if(lamp){
        if(lamp.lit){showToast('This street lamp is already lit');return;}
        if(roomWorld){showToast('Street lamp marking currently supports local worlds only');return;}
        if(!inBuildRange(lamp.y)||!canRoomCoreEdit(lamp.x,lamp.y,lamp.z,CITY_CROWN_LIT))return;
        if(mode==='survival'&&heldStack(hand)?.id!=='torch')return;
        if(setEditedBlock(lamp.x,lamp.y,lamp.z,CITY_CROWN_LIT)){
          if(mode==='survival'){spendFromHand(hand,'torch');queueSave(false);}
          swing();foley.play('place','torch');updateTarget();showToast('Street lamp lit');return;
        }
        return;
      }
    }
    if(!remote&&['bucket','water_bucket','lava_bucket'].includes(item)){if(useFluidBucket(item,hand)){swing();updateTarget();}return;}
    if(!remote&&mode==='survival'){
      if(currentTarget&&(!farmSneak()||item==='berry_seed'&&farmAllowed()&&skill('farm_row'))){
        const {x,y,z}=currentTarget;
        if(cultivateBlock(x,y,z,getBlock(x,y,z)?.type,item,hand)){swing();updateTarget();return;}
      }
      if(item==='wildberry'&&vitals.food<MAX_FOOD-.001){
        if(eatWildberry(hand))showToast('Ate wildberries');
        return;
      }
    }
    if(!remote&&mode==='creative'&&currentTarget){
      const {x,y,z}=currentTarget,type=getBlock(x,y,z)?.type;
      if(item==='wooden_hoe'&&(type==='grass'||type==='dirt')&&!getBlock(x,y+1,z)){
        setEditedBlock(x,y,z,'tilled_soil');swing();return;
      }
      if(item==='berry_seed'&&type==='tilled_soil'&&inBuildRange(y+1)&&!getBlock(x,y+1,z)){
        setEditedBlock(x,y+1,z,CROPS[0]);swing();return;
      }
    }
    if(isSign(item)&&(remote||roomWorld)){showToast("Signs currently support local worlds only");return;}
    const source=mode==='creative'&&item==='water',plant=BLOCK_BY_ID.get(item)?.plant;
    if(remote&&BLOCK_BY_ID.get(item)?.fluid)continue;
    if(!(mode==='creative'?(BLOCK_BY_ID.has(item)&&!BLOCK_BY_ID.get(item).internal):placeableBlock(item))||!currentTarget)continue;
    const hit=getBlock(currentTarget.x,currentTarget.y,currentTarget.z);
    const combined=buildingShape(item)&&mergeSlab(item,hit?.type,currentTarget.normal);
    if(combined){
      const {x,y,z}=currentTarget;
      if((!remote&&!buildDragCellAllowed(x,y,z,combined))||!canRoomCoreEdit(x,y,z,combined)||blockIntersectsPlayer(x,y,z,combined))continue;
      if(!remote&&drag&&hand===selectedSlot&&startBuildDrag(x,y,z,item,currentTarget,buildingShape(hit.type).half==='bottom'?'top':'bottom'))return;
      if(mode==='survival'&&!spendFromHand(hand,item))continue;
      if(setEditedBlock(currentTarget.x,currentTarget.y,currentTarget.z,combined)){
        swing();if(mode==='survival')queueSave(false);foley.play('place',item);return;
      }
      continue;
    }
    const spot=isReplaceableCover(hit?.type)?currentTarget:currentTarget.previous;
    if(!spot)continue;
    const {x,y,z}=spot;
    if(!inBuildRange(y)){showToast(y>WORLD_CEILING?'Build limit: Y='+WORLD_CEILING:'Bedrock floor: Y=0');return;}
    if(platformDemo&&(platformDemo.assembled?vehicleCollides(platformDemo,[x,y,z,x+1,y+1,z+1]):platformBoxCollision(platformDemo,[x,y,z,x+1,y+1,z+1]))){showToast('Aim at a vehicle face to build on it');return;}
    if(isDoorItem(item)){
      const below=getBlock(x,y-1,z);
      const placement=doorPlacement(x,y,z,yaw,(bx,by,bz)=>{
        const existing=getBlock(bx,by,bz);return inBuildRange(by)&&world.loaded(bx,bz)&&(!existing||isReplaceableCover(existing.type))&&!blockIntersectsPlayer(bx,by,bz);
      },item);
      if(!placement||!solidBlock(below)||BLOCK_BY_ID.get(below.type)?.partial){showToast('Door needs two clear spaces on solid ground');continue;}
      if(mode==='survival'&&!spendFromHand(hand,item))continue;
      for(const row of placement)setEditedBlock(...row);
      swing();if(mode==='survival')queueSave(false);foley.play('place','oak_planks');return;
    }
    if(item===BED_ITEM||item===REPAIR_BENCH){
      const pair=item===REPAIR_BENCH?repairBenchPlacement:bedPlacement;
      const placement=pair(x,y,z,yaw,(bx,by,bz)=>{
        const existing=getBlock(bx,by,bz),below=getBlock(bx,by-1,bz);
        return inBuildRange(by)&&world.loaded(bx,bz)
          &&(!existing||isReplaceableCover(existing.type))
          &&solidBlock(below)&&!BLOCK_BY_ID.get(below.type)?.partial&&!blockIntersectsPlayer(bx,by,bz)&&canRoomCoreEdit(bx,by,bz);
      });
      if(!placement){showToast(item===REPAIR_BENCH?'Repair Bench needs two clear spaces on level ground':'Bed needs two clear spaces on level ground');continue;}
      if(mode==='survival'&&!spendFromHand(hand,item))continue;
      for(const row of placement)setEditedBlock(...row);
      swing();if(mode==='survival')queueSave(false);
      foley.play('place',item);return;
    }
    if(!remote&&drag&&hand===selectedSlot&&startBuildDrag(x,y,z,item))return;
    const stackAt=getBlock(x,y,z);
    const rows=placedBlockRows(x,y,z,item,yaw,player.sneaking,[currentTarget.x,currentTarget.y,currentTarget.z]);
    if(!rows.length){if(isLadder(item))showToast('Place a ladder against a full wall block');continue;}
    const placedId=rows[0]?.[3]??item;
    if(stackAt&&!isReplaceableCover(stackAt.type)&&(stackAt.type!=='water'||source&&!stackAt.strength)&&!mergeDestinationAllowed(x,y,z,placedId)||!source&&!plant&&blockIntersectsPlayer(x,y,z,placedId))continue;
    if(Object.hasOwn(FORESTRY_SAPLINGS,item)&&!canPlantSapling(getBlock(x,y-1,z)?.type)){showToast('Plant saplings on soil');continue;}
    if(plant&&!solidBlock(getBlock(x,y-1,z))){showToast('Needs solid ground');continue;}
    if(item==='torch'&&!solidBlock(getBlock(x,y-1,z))){showToast('Place the torch on solid ground');continue;}
    if(mode==='survival'&&!spendFromHand(hand,item))continue;
    for(const row of rows)setEditedBlock(...row);
    swing();
    if(mode==='survival')queueSave(false);
    foley.play('place',item);if(isSign(item))openSignEditor([x,y,z]);return;
  }
}
const biomeLabels={meadow:'Wild Meadow',forest:'Poplar Forest',poplar:'Poplar Forest',frostwood:'Frostwood',taiga:'Frostwood',dunes:'Sun Dunes',desert:'Sun Dunes',mesa:'Red Mesa',alpine:'Snowcap Peaks',peaks:'Snowcap Peaks',basalt:'Basalt Uplands',legacy:'Classic Lowlands'};
const paceMeter=document.querySelector('#pace-meter');
let paceSpeed=0;
function updatePaceMeter(speed,dt,controls){
  if(!controls||!skill('trail_coast')||speed<.075){paceSpeed=0;return;}
  paceSpeed+=(speed-paceSpeed)*(1-Math.exp(-dt*9));
}
function paintPaceMeter(){
  const show=skill('trail_coast')&&playing&&hudVisible&&!debugFlight&&!isDead()&&paceSpeed>=.1;
  paceMeter.hidden=!show;
  if(!show)return;
  const momentum=player.sprinting?' / '+runMomentum.multiplier.toFixed(2)+'x momentum':'';
  const label=paceSpeed.toFixed(1)+' blocks/s'+momentum;
  if(paceMeter.textContent!==label)paceMeter.textContent=label;
}
function updateHud(time) {
  if (time - lastHudUpdate < 90) return;
  lastHudUpdate = time;
  paintPaceMeter();skillMeters.tick();
  if(!clockHud.hidden)paintClock();
  wardHud.hidden=clockHud.hidden||!mobs.warded;
  if(furnaceSelection)paintFurnace();
  const biome=biomeAt(Math.floor(player.x),Math.floor(player.z),profile,player.y);
  const biomeLabel=biome==='drowned_caverns'?'Drowned Caverns':MARINE_BIOMES[biome]?.label||WORLD_BIOMES[biome]?.label||biomeLabels[typeof biome==='string'?biome:biome?.id]||biome?.name||(profile==='legacy'?'Classic Lowlands':'Highlands');

  const coordinates = `XYZ  ${player.x.toFixed(1)} / ${player.y.toFixed(1)} / ${player.z.toFixed(1)}`;
  if(ui.coordinates.textContent!==coordinates)ui.coordinates.textContent=coordinates;
  if (debugVisible) {
    const hit = currentTarget ? `${currentTarget.x} ${currentTarget.y} ${currentTarget.z}` : 'none';
    ui.debug.innerHTML = [
      'WILDGRID · WEB SPIKE',
      `XYZ ${player.x.toFixed(2)} / ${player.y.toFixed(2)} / ${player.z.toFixed(2)}`,
      `BLOCK ${Math.floor(player.x)} ${Math.floor(player.y)} ${Math.floor(player.z)}`,
      `BODY ${player.facingYaw.toFixed(3)} CAM ${player.yaw.toFixed(3)}`,
      `HEAD ${player.headYaw.toFixed(4)}`,
      `FACING ${cameraDirection().map((value) => value.toFixed(2)).join(' / ')}`,
      `TARGET ${hit}`,
      `BIOME ${biomeLabel} | BUILD Y=1–${WORLD_CEILING}`,
      `CHUNKS ${world.chunks.size} / ${(renderRadius()*2+1)**2} | CENTER ${chunkCoord(player.x)} ${chunkCoord(player.z)}`,
      `WORLD BLOCKS ${[...world.chunks.values()].reduce((n,c)=>n+c.blocks.size,0).toLocaleString()}`,
      'SPRINT '+(sprintToggled?'ON':'OFF')+(movementPose.motion==='run'?' (RUNNING '+runMomentum.multiplier.toFixed(2)+'x)':''),
      'STANCE '+(player.sneaking?'SNEAK':'UP')+' EYE '+player.eyeHeight.toFixed(2),
      'STILLWATCH '+mobs.mobs.length+(mobs.warded?' / TORCH WARD':'')+(mobs.mobs.length?' / NEAR '+Math.min(...mobs.mobs.map(m=>Math.hypot(m.x-player.x,m.z-player.z))).toFixed(2):''),
      'LOD '+vistaChunks(gameOptions.values.vistaDistance,renderRadius(),Boolean(touch?.enabled))+' chunks / '+vistaDrawCount+' patches | WILDLIFE '+wildlife.mobs.length,
      'AIR '+player.airPose.toUpperCase()+' | ELYTRA '+(cpmElytra.checked?'ON':'OFF'),
      debugFlight?(mode==='creative'?'F7 LAND HERE':'F7 RETURN')+' / '+gameOptions.keyName('Space')+' UP / '+sneakKeyName()+' DOWN / '+gameOptions.keyName('ShiftLeft')+' BOOST':'F7 FLY / F3 HIDE',
    ].join('<br>');
  }
}

function liveWorldMenu(){
  return npcOrder.isOpen||quickWheel.open||roomRoster.dialog.open||vehiclePreviewDialog.open||warpDialog.open||repairDialog.open||toolRepairDialog.open||cutterDialog.open||signDialog.open||wheelDialog?.open||!ui.inventory.hidden||gameOptions.isOpen||avatarDialog.open||animationMenu.open||
    worldMap?.isOpen||gameChat?.isOpen||skillPanel.open;
}
function readAutoDoor({x,y,z}){
  if(!world.loaded(x,z)||roomCoreAccess?.claimed(x,y,z)||roomCoreAccess?.claimed(x,y+1,z))return null;
  const type=world.getMeshType(x,y,z),p=doorPart(type);
  if(!p||p.half!=='bottom')return null;
  return {x,y,z,type,id:p.item,dir:p.dir,open:p.open};
}
function changeBuildingFixture(x,y,z,type){
  const id=toggleFixture(type);if(!id||!canRoomCoreEdit(x,y,z,id)||blockIntersectsPlayer(x,y,z,id))return false;
  if(roomWorld?.isHost&&placedFixtureBoxes(x,y,z,id,true).some(b=>[...roomWorld.avatars.values()].some(p=>x+b[3]>p.x-PLAYER_RADIUS&&x+b[0]<p.x+PLAYER_RADIUS&&z+b[5]>p.z-PLAYER_RADIUS&&z+b[2]<p.z+PLAYER_RADIUS&&y+b[4]>p.y+.02&&y+b[1]<p.y+(p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT))))return false;
  if(!setEditedBlock(x,y,z,id))return false;
  foley.play('door',buildingFixtureItem(type));if(mode==='survival')queueSave(false);updateTarget();return true;
}
function changeDoor(x,y,z,type,auto){
  const next=toggleDoor(x,y,z,type,world.getMeshType);
  if(!next||!next.every(row=>canRoomCoreEdit(...row)))return false;
  const peers=roomWorld?.isHost?[...roomWorld.avatars.values()]:[];
  if(next.some(([a,b,c,id])=>{
    if(blockIntersectsPlayer(a,b,c,id))return true;
    const [lx,ly,lz,hx,hy,hz]=worldFurnitureBounds(id);
    return peers.some(p=>a+hx>p.x-PLAYER_RADIUS&&a+lx<p.x+PLAYER_RADIUS&&c+hz>p.z-PLAYER_RADIUS&&c+lz<p.z+PLAYER_RADIUS&&b+hy>p.y+.02&&b+ly<p.y+(p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT));
  }))return false;
  if(roomWorld?.isHost&&roomEditKeys.size+next.filter(r=>!roomEditKeys.has(r.slice(0,3).join(','))).length>ROOM_EDIT_LIMIT-12)return false;
  if(!next.every(row=>setEditedBlock(...row)))return false;
  const [a,b,c]=next[0];
  if(!auto){const d=readAutoDoor({x:a,y:b,z:c});if(d)automaticDoors.manual(d,worldTime);}
  const distance=Math.hypot(a+.5-player.x,b-player.y,c+.5-player.z);
  if(distance<14)foley.play('door',fixtureItem(type),auto?Math.max(.22,.78-distance*.045):.82);
  if(!auto&&mode==='survival')saveWorld(false);
  return true;
}
function tickAutomaticDoors(controls){
  if(!gameOptions.values.automaticDoors||debugFlight||roomWorld&&!roomWorld.isHost||isDead()||worldTime<nextAutoDoorTick)return;
  nextAutoDoorTick=worldTime+.07;
  const persons=[],nextPositions=new Map();
  const add=(id,p,enabled)=>{
    const last=autoPlayerSince.get(id);
    nextPositions.set(id,{x:p.x,z:p.z});
    const dx=last?p.x-last.x:0,dz=last?p.z-last.z:0,n=Math.hypot(dx,dz);
    persons.push({x:p.x,y:p.y,z:p.z,sneaking:p.sneaking,moving:enabled&&n>.008&&n<2,dx:n>0?dx/n:0,dz:n>0?dz/n:0});
  };
  add('',player,controls&&!creativeFlying);
  if(roomWorld?.isHost)for(const [id,p] of roomWorld.avatars)add(id,p,!['creativeflight','flight','glide'].includes(p.airPose)&&p.moving);
  autoPlayerSince=nextPositions;
  const seen=new Map();
  for(const p of persons){
    if(!p.moving||p.sneaking)continue;
    const baseX=Math.floor(p.x),baseY=Math.floor(p.y),baseZ=Math.floor(p.z);
    for(let x=baseX-2;x<=baseX+2;x++)for(let z=baseZ-2;z<=baseZ+2;z++){
      if(!world.loaded(x,z))continue;
      for(let y=baseY-1;y<=baseY+1;y++){
        const d=readAutoDoor({x,y,z});
        if(d)seen.set(doorMotionKey(x,y,z),d);
      }
    }
  }
  if(seen.size||automaticDoors.hasWork())automaticDoors.step(worldTime,seen.values(),persons,[...mobs.mobs,...wildlife.mobs],readAutoDoor,
    (d,open)=>d.open!==open&&changeDoor(d.x,d.y,d.z,d.type,true));
}
function simulationRunning(){
  return started&&!isDead()&&(Boolean(roomWorld)||ui.pause.hidden||liveWorldMenu());
}
function stepRoadVehicleFrame(v,dt,elapsed,controls){
  // Fit more short collision steps into a slow frame rather than slowing the car below 22 fps.
  const budget=Math.max(dt,Math.min(.12,elapsed)),count=Math.max(1,Math.ceil(budget/.025));
  const x=v.x,z=v.z;
  for(let i=0;i<count;i++){
    if(platformDemo!==v)break;
    updatePlayer(budget/count,controls);
  }
  // Ground speed is the displacement actually accepted by the collision solver, per wall-clock second.
  const measured=elapsed>0&&elapsed<=.25?Math.hypot(v.x-x,v.z-z)/elapsed:0;
  v.roadSpeed=elapsed>.25?0:(v.roadSpeed??0)+(measured-(v.roadSpeed??0))*(1-Math.exp(-elapsed/.10));
}
function paintRoadSpeed(v){
  if(!roadSpeedHud)return;
  const shown=!!(started&&playing&&hudVisible&&v?.assembled&&v.pilot&&!helmPowered(v)&&!liveWorldMenu()&&!debugFlight);
  roadSpeedHud.hidden=!shown;
  if(shown){
    const speed=v.roadSpeed??0,label=(speed<.05?0:speed).toFixed(1)+' blocks/s';
    if(roadSpeedHud.textContent!==label)roadSpeedHud.textContent=label;
  }
}
const voiceHud=document.querySelector('#voice-hud');
let fieldVoice=null,lastVoiceHud=0;
function canFieldVoice(){
  return started&&playing&&!worldLoad&&!rigPick&&!liveWorldMenu()&&ui.pause.hidden&&!isDead()&&
    !document.hidden&&document.hasFocus();
}
function stopFieldVoice(){
  if(fieldVoice){fieldVoice.release();fieldVoice=null;}
}
function paintFieldVoice(now){
  if(fieldVoice&&(!canFieldVoice()||fieldVoice!==roomWorld?.voice))stopFieldVoice();
  if(now<lastVoiceHud)return;
  lastVoiceHud=now+100;
  const voice=roomWorld?.voice,status=voice?.status();
  const visible=!!(status?.enabled&&canFieldVoice());
  if(voiceHud.hidden===visible)voiceHud.hidden=!visible;
  if(!visible)return;
  const state=status.sending?'live':status.pending?'pending':'ready';
  const key=gameOptions.keyName('voicePushToTalk');
  const msg=state==='live'?'Mic live · release '+key:state==='pending'?'Starting microphone…':status.listeners?'Hold '+key+' to talk':'Voice · nobody in range';
  if(voiceHud.dataset.state!==state)voiceHud.dataset.state=state;
  if(voiceHud.textContent!==msg)voiceHud.textContent=msg;
}
function frame(time) {
  if(chestFlights.length||chestNotices.length)pruneChestFlights(time);
  paintFieldVoice(time);
  if(worldLoad){lastFrame=time;tickWorldLoad(worldLoad);requestAnimationFrame(frame);return;}
  const mapOpen=worldMap?.mode==='map';
  const {maxFps,vsync,fpsGraph}=gameOptions.values;
  const renderDt=mapOpen?null:framePacer.take(time,maxFps,vsync);
  frameGraph.setVisible(started&&!mapOpen&&hudVisible&&fpsGraph,framePacer.targetFps||maxFps);
  measureFrame=frameGraph.isVisible;
  const frameStart=measureFrame?performance.now():0;
  if(measureFrame)frameGraph.observeTick(time,renderDt===null);
  else {debrisMs=meshMs=editMs=0;frameCosts.main=frameCosts.upload=frameCosts.stream=frameCosts.lod=0;}
  const elapsed=lastFrame>0?Math.max(0,(time-lastFrame)/1000):0;
  const dt=Math.min(.045,elapsed);
  lastFrame = time;
  stepVehicleJump(time);tickPersonalWarp(time);
  touch?.sync();paintThrow();skillPanel.tick();
  gearHudFrame();paintGripHud();
  equip.step(selectedVisual(),dt);offEquip.step(offhandItem(),dt);
  const controls=playing&&ui.pause.hidden&&!liveWorldMenu()&&(touch?.canPlay??true), simulating=simulationRunning();
  if(simulating&&!document.hidden){
    skyWhaleTime+=Math.min(elapsed,.15);
    if(started&&mode==='creative'&&!roomWorld){creativeWeatherSeconds+=dt;creativeWeatherSave+=dt;if(creativeWeatherSave>=20)saveCreativeWeather();}
  }
  if(started&&playing&&simulating&&!document.hidden&&!inRoomSave()&&elapsed<1)cardPlaySeconds+=elapsed;
  titleEcho.observe(player.x,player.y,player.z,controls&&simulating&&!debugFlight&&!creativeFlying&&!platformDemo?.pilot,time);
  if(simulating&&!roomWorld)projectiles.step(dt);
  if(simulating)collectArrows();
  if(!simulating&&pendingCoreWarp)finishCoreWarp();
  const airHint=Boolean(started&&playing&&hudVisible&&platformDemo?.pilot&&helmPowered(platformDemo)&&!liveWorldMenu()&&!touch?.enabled);
  if(rigControlHint){
    if(rigControlHint.hidden===airHint){rigControlHint.hidden=!airHint;ui.hint.hidden=airHint||!started;}
    if(airHint){
      rigControlHint.classList.toggle('latched',helmLatches(platformDemo));
      rigControlHint.classList.toggle('marine',!!platformDemo.marine);
    }
  }
  if(rigExit)rigExit.hidden=!(started&&platformDemo?.pilot&&!liveWorldMenu());
  if((!started||!playing||!hudVisible||liveWorldMenu())&&!helmHologram.hidden)helmHologram.hidden=true;
  if(simulating||!started||animationMenu.open)previewClock+=dt*1000;
  if(simulating){
    // Menus release controls without freezing physics or world systems.
    if(rigPick&&isDead())closeRigPick(false);
    if(rigPick&&controls)stepRigPick(dt);
    const footX=player.x,footY=player.y,footZ=player.z;
    const portalFrom=portalIndex.size&&controls&&!rigPick&&localPortals()&&!debugFlight?[player.x,player.y,player.z]:null;
    if(debugFlight){if(controls)moveDebugCamera(dt);}
    else{
      if(controls&&!rigPick&&touch?.jumpHeld&&!traversalReady())jump(false);
      const rig=platformDemo;
      if(rig?.assembled&&rig.pilot&&!helmPowered(rig)&&!document.hidden)stepRoadVehicleFrame(rig,dt,elapsed,controls);
      else updatePlayer(dt,controls&&!rigPick);
    }
    if(portalFrom)stepPortalCross(portalFrom,time);
    if(weatherSample){
      if(weatherPreset==='auto')weatherSnowAmount=stepSnowAmount(weatherSnowAmount,weatherSample,dt);
      else weatherSnowPreview=stepSnowAmount(weatherSnowPreview,weatherSample,dt,true);
    }
    if(started&&controls&&snowCover&&snowDrawn>0&&player.grounded&&!creativeFlying&&!debugFlight&&!rigPick&&!platformDemo?.pilot){
      const dx=player.x-footX,dz=player.z-footZ,walk=Math.hypot(dx,dz);
      if(walk>.002&&walk<1&&Math.abs(player.y-footY)<.65){
        snowStride+=walk;
        if(snowStride>=.62){
          snowStride%=.62;snowFoot=-snowFoot;
          snowCover.stamp(player.x,player.y,player.z,Math.atan2(dx,dz),snowFoot);
        }
      }else if(walk>=1)snowStride=0;
    }else snowStride=0;
    if(pendingCoreWarp)stepCoreWarp(time);
    const eye=[player.x,player.y+player.eyeHeight,player.z],v=platformDemo;
    const dry=vehicleWaterOverride(v,...eye)===false;
    swimMotes.step(dt,eye,player.yaw,dry?exteriorSwimWater:waterAt,
      dry?!!nearbyWaterPoint(eye,true):waterAt(...eye));
    if(mode==='creative'&&!roomWorld&&drops.items.length){drops.step(dt,player);saveDrops();}
    if(platformDemo?.assembled){if(mode==='creative'&&!roomWorld)furnaces.step(dt);}else if(!roomWorld)platformDemo?.forge.step(dt);
    if(!isDead()&&mode==='survival'){
      if(!roomWorld?.isHost){dayClock.step(dt);if(!roomWorld)furnaces.step(dt);}
      if(!roomWorld||roomWorld.isHost)growFarm(dt);mastery.tick(dt);
      if(!debugFlight){if(!roomWorld?.isHost)stepNightMobs(dt);stepWallWatcher(dt);if(!isDead()){drops.step(dt,player);saveDrops();}}
    }
    if(queuedSword&&(!controls||playerModel||queuedSword!==selectedVisual()||handAction!=='break'))queuedSword=null;
    if(controls&&playing&&queuedSword&&worldTime-handSwingStart>=SWORD_SWEEP_SECONDS)swingMain();
    if(simulationRunning()){
      if(playing&&!liveWorldMenu()){stepLocalAnomalies(dt);stepPlayerNpcs(dt);}
      if(drawWildlife&&!roomWorld)wildlife.tick(dt,player,WILD_PER_PLAYER,Math.min(gameOptions.values.entityDistance,renderRadius()*16+10));
      if(roomWorld&&!roomWorld.isHost)blendRoomWildlife(dt);
      if((!roomWorld||roomWorld.isHost)&&worldTime>=nextMobCheckpoint){nextMobCheckpoint=worldTime+5;void wildlife.checkpoint();}
      if(playing&&!debugFlight&&!isDead())ambientCreatureCall(dt);
      tickAutomaticDoors(controls);
      if(controls&&playing&&!rigPick){updateTarget();stepMining(dt);}
      else {currentTarget=null;currentMob=currentWild=null;}
      worldTime+=dt;
    }
  }
  if(simulating&&(fallingTrees.length||timberChanges.length||timberCanopyChecks.size||timberSeamChecks.size))stepTreeFalls(dt);
  if(simulating&&!debugFlight&&(!roomWorld||roomWorld.isHost)&&forestry.tick(dt,touch?.enabled?.65:1.3))queueSave(false);
  if(simulating&&!debugFlight&&fragments.pieces.length){
    const before=measureFrame?performance.now():0;
    fragments.step(dt,(x,y,z)=>solidBlock(getBlock(x,y,z)),waterAt);
    if(measureFrame)debrisMs+=performance.now()-before;
  }
  updateNpcDangerHud();updateNpcTrackerHud();updateNpcGoHud();
  if(!playing||!(touch?.canPlay??true))stopMining();
  if(titlePanorama&&!started&&!worldLoad&&!titleReducedMotion.matches)titleYaw=(titleYaw+dt*titleRotationRate)%(2*Math.PI);
  const streamStart=measureFrame?performance.now():0;
  if(time>=portalHandoffUntil)updateChunkWindow();
  if(measureFrame)frameCosts.stream=Math.max(frameCosts.stream,performance.now()-streamStart);
  if(simulating&&started&&mode==='survival'&&!roomWorld&&!debugFlight&&dayClock.growthSeconds>=nextGrassScan){
    nextGrassScan=dayClock.growthSeconds+.28;
    if(grassGrowth.step(dayClock.growthSeconds,grassWorld))queueSave(false);
  }
  if((simulating||!started)&&time>=nextWaterTick){nextWaterTick=time+180;world.stepWater(200,washWorldDecor);}
  if(simulating&&time>=nextLavaTick){
    nextLavaTick=time+180;
    world.stepLava(96,(x,y,z,id)=>roomWorld&&!roomWorld.isHost?false:setEditedBlock(x,y,z,id),washWorldDecor);
  }
  if(simulating&&!inRoomSave()&&world.lavaDirty&&time>=nextLavaSave){
    nextLavaSave=time+3000;
    if(!saveTimer)saveWorld(false);
  }
  const beforeMesh=measureFrame?performance.now():0;
  const prevUpload=frameCosts.upload;
  const queuedMeshes=time>=portalHandoffUntil?rebuildNearbyChunks(4):0;
  publishMeshEdits();
  if(measureFrame)meshMs=Math.max(meshMs,performance.now()-beforeMesh-(frameCosts.upload-prevUpload));
  stepChunkPresentation(dt);
  updateHud(time);paintRoadSpeed(platformDemo);
  const hideNames=mapOpen||!roomWorld||!hudVisible;
  if(roomNameLayer&&roomNameLayer.hidden!==hideNames)roomNameLayer.hidden=hideNames;
  tickNavigation(time);
  if(!mapOpen){
    if(renderDt!==null){
      if(started&&playing&&!document.hidden&&!gameOptions.values.renderScale)dynamicResolution.sample(time,framePacer.targetFps||maxFps);
      else dynamicResolution.suspend();
      const sampling=frameGraph.begin(time);
      gpuTimer.begin(time,sampling&&debugVisible);
      drawScene(renderDt);
      gpuTimer.end();
      if(sampling){
        frameCosts.main=Math.max(frameCosts.main,performance.now()-frameStart);
        frameGraph.end(time,debrisMs,meshMs,fragments.pieces.length,editMs,queuedMeshes,cpmMs,renderStats,frameCosts,gpuTimer.ms);
      }
      frameCosts.main=frameCosts.stream=frameCosts.lod=frameCosts.upload=0;
      debrisMs=meshMs=editMs=cpmMs=0;
    }
  }else {framePacer.reset();dynamicResolution.suspend();gpuTimer.begin(time,false);worldMap?.hidePings();}
  worldMap?.tick(time);
  if(!mapOpen){queueIdleMeshes(queuedMeshes);queueIdleGeneration(queuedMeshes);}
  requestAnimationFrame(frame);
}

function handleKeyDown(event) {
  const matches=action=>gameOptions.matches(action,event);
  const physical=event.code;
  if(event.isComposing||event.keyCode===229||event.metaKey||event.getModifierState?.('AltGraph'))return;
  const text=event.target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable=false])');
  if(usesCtrl(event)){
    // Some browser shortcuts (including Ctrl+W in a normal tab) never reach this handler.
    if(physical==='KeyW'&&started&&playing&&ui.pause.hidden&&!text&&!liveWorldMenu())event.preventDefault();
    return;
  }
  if(event.repeat&&heldKeyboard.has(physical)&&!pressed.has(heldKeyboard.get(physical).code))return;
  if(vehiclePreviewDialog.open||ui.multiplayer.open)return;
  if(loadScreen.isOpen){if(event.code!=='Escape'&&!event.target?.closest('#load-screen'))event.preventDefault();return;}
  if(skillPanel.open){if(event.code==='Escape'||!text&&matches('KeyK')){event.preventDefault();if(!event.repeat)closeSkills();}else if(event.code==='Tab'){const list=[...document.querySelectorAll('#skills-panel button:not(:disabled)')];const at=list.indexOf(document.activeElement);if(at<0||(!event.shiftKey&&at===list.length-1)||(event.shiftKey&&at===0)){event.preventDefault();(event.shiftKey?list.at(-1):list[0])?.focus();}}return;}
  if(wheelDialog?.open){
    if(!text&&(matches('wheelRotate')||matches('wheelRotateReverse'))){
      event.preventDefault();if(!event.repeat)rotateWheelPreview(matches('wheelRotateReverse')?-1:1);
    }
    return;
  }
  if(chestAreaAim&&event.code==='Escape'&&!gameChat?.isOpen&&!liveWorldMenu()){event.preventDefault();clearChestArea();return;}
  if(npcGoAim&&event.code==='Escape'&&!gameChat?.isOpen&&!liveWorldMenu()){event.preventDefault();clearNpcGoAim();return;}
  if(chestMenu?.settingsOpen)return;
  if(npcOrder.isOpen){if(event.code==='Escape'&&!event.isComposing&&event.keyCode!==229){event.preventDefault();if(!event.repeat)npcOrder.close();}return;}
  if(warpDialog.open)return;
  if(event.code==='Escape'&&!event.repeat&&!worldMap?.isOpen&&(pendingVehicleJump||observedVehicleJump)&&cancelVehicleJump()){event.preventDefault();return;}
  if(worldMap?.isOpen){worldMap.key(event,!text&&matches('KeyM')?'KeyM':!text&&matches('KeyG')?'KeyG':null);return;}
  if(event.target?.closest?.('#mini-map')&&['Enter','Space'].includes(event.code))return;
  if(gameChat?.isOpen){
    if(event.code==='Escape'&&!event.isComposing&&event.keyCode!==229){event.preventDefault();gameChat.hide();}
    return;
  }
  if(avatarDialog.open){
    if(event.code==='Escape'||!text&&matches('F8')){event.preventDefault();if(!event.repeat)closeAvatarMenu();}
    return;
  }
  if(gameOptions.isOpen||isDead())return;
  if(text&&event.code!=='Escape')return;
  if(actionStyle()&&playing&&ui.pause.hidden&&!liveWorldMenu()&&(matches('actionDodge')||viewMode&&matches('actionLock'))){
    event.preventDefault();if(!event.repeat){if(matches('actionDodge'))startActionDodge();else toggleActionLock();}return;
  }
  if(matches('KeyK')&&!event.repeat&&mode==='survival'){event.preventDefault();openSkills();return;}
  if(matches('F8')&&!animationMenu.open){
    event.preventDefault();if(!event.repeat)openAvatarMenu();return;
  }
  if(platformDemo?.pilot&&started&&playing&&!liveWorldMenu()&&matches('helmFreeLook')){
    event.preventDefault();holdKeyboard(event,'AltLeft','helmFreeLook');return;
  }
  if(platformDemo?.pilot&&ui.inventory.hidden&&!animationMenu.open&&
     (matches('helmLeave')||event.code==='Escape')){
    event.preventDefault();leaveRigHelm();return;
  }
  const actionCode=gameCode(event);
  if(!ui.inventory.hidden&&matches('packLock')){
    event.preventDefault();holdKeyboard(event,'PackLock','packLock');return;
  }
  const hotkey=/^Digit([1-9])$/.exec(actionCode??'');
  if(hotkey&&mode==='survival'&&!ui.inventory.hidden){
    const hovered=ui.inventory.querySelector('button[data-sv-kind="pack"]:hover,button[data-store-key^="pack"]:hover,button[data-forge-slot^="bag:"]:hover');
    if(hovered){
      event.preventDefault();
      if(!event.repeat&&survival.swapPackHotbar(Number(hovered.dataset.svIndex??hovered.dataset.storeKey?.slice(4)??hovered.dataset.forgeSlot?.slice(4)),Number(hotkey[1])-1)){
        if(furnaceSelection)paintFurnace();
        if(chestSelection)chestMenu?.paint();
      }
      return;
    }
  }
  if((chestSelection||furnaceSelection)&&!ui.inventory.hidden){
    if(event.code==='Tab'){
      const buttons=[...ui.inventory.querySelectorAll('button:not(:disabled)')].filter(button=>!button.closest('[hidden]'));
      const first=buttons[0],last=buttons.at(-1);
      if(event.shiftKey&&event.target===first&&last){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&event.target===last&&first){event.preventDefault();first.focus();}
      return;
    }
    if(['Space','Enter','NumpadEnter'].includes(event.code))return;
  }
  if(lineDrag&&physical==='Escape'){event.preventDefault();cancelBuildLine();return;}
  if(platformDemo?.pilot&&helmPowered(platformDemo)&&playing&&ui.inventory.hidden&&
     (matches('helmStrafeLeft')||matches('helmStrafeRight'))){
    const left=matches('helmStrafeLeft');
    event.preventDefault();holdKeyboard(event,left?'AirKeyQ':'AirKeyE',left?'helmStrafeLeft':'helmStrafeRight');return;
  }
  if(rigPick&&playing&&ui.pause.hidden&&!liveWorldMenu()){
    const action=matches('rigMode')?'mode':matches('rigSource')?'source':matches('rigClear')?'clear':
      matches('rigSave')||keyBindings().rigSave==='Enter'&&physical==='NumpadEnter'?'save':matches('rigCancel')||physical==='Escape'?'cancel':null;
    if(action){event.preventDefault();if(!event.repeat)rigPickAction(action);return;}
    const key=actionCode;
    if(['KeyW','KeyA','KeyS','KeyD','Space','KeyC','ShiftLeft','ShiftRight'].includes(key)){
      event.preventDefault();holdKeyboard(event,key);
    }
    return;
  }
  const code=actionCode;
  if(animationMenu.open){
    if(code==='Escape'||(code==='animationMenu'&&event.target!==animationSearch)){
      event.preventDefault();closeAnimationMenu();
    }
    return;
  }
  if(event.target?.matches?.('input,select,textarea')&&!(event.target===creativeSearch&&code==='Escape'))return;
  if(matches('helmTrim')&&platformDemo?.pilot&&helmLatches(platformDemo)&&playing&&!liveWorldMenu()){
    event.preventDefault();
    if(!event.repeat){resetHelmTrim(platformDemo);for(const k of ['KeyW','KeyS','KeyA','KeyD'])pressed.delete(k);}
    return;
  }
  if(!code)return;
  if(code==='voicePushToTalk'){
    if(canFieldVoice()&&roomWorld?.voice?.status().enabled){
      event.preventDefault();
      if(!event.repeat&&!fieldVoice){fieldVoice=roomWorld.voice;void fieldVoice.hold();}
    }
    return;
  }
  if(code==='KeyR'&&mode==='survival'){
    event.preventDefault();
    if(!event.repeat){
      if(chestSelection&&!ui.inventory.hidden)chestMenu?.quickStack();
      else stackIntoAimedChest();
    }
    return;
  }
  if((chestSelection||furnaceSelection)&&!ui.inventory.hidden&&code!=='Escape'&&code!=='KeyE'){
    event.preventDefault();return;
  }
  if(started&&playing&&!event.repeat&&(code==='KeyT'||code==='Slash')&&ui.inventory.hidden){
    event.preventDefault();gameChat?.show(code==='Slash'?'/':'');return;
  }
  if(code==='F7'&&started){event.preventDefault();if(!event.repeat)toggleDebugFlight();return;}
  if(code==='ShiftLeft'||code==='ShiftRight'){
    if(debugFlight){holdKeyboard(event,'ShiftLeft');return;}
    if(!event.repeat&&started&&playing){
      sprintToggled=!sprintToggled;showToast('Sprint: '+(sprintToggled?'On':'Off'));
    }
    return;
  }
  if(code==='KeyO'&&!event.repeat){toggleOrbitFacing();return;}
  if(code==='KeyZ'&&!event.repeat){toggleOrbitZoom();return;}
  if((code==='KeyM'||code==='mapLayout')&&!event.repeat){if(started&&playing){event.preventDefault();worldMap?.show(code==='mapLayout'?'layout':'map');}return;}
  if(code==='KeyH'&&!event.repeat){toggleEmptyHand();return;}
  if(code==='KeyL'&&!event.repeat){toggleLighting();return;}
  if (code === 'F5') {
    if(!started||worldLoad)return;
    event.preventDefault();
    if (!event.repeat) cycleView();
    return;
  }
  if((code==='KeyG'||code==='partyBeacon'||code==='animationMenu')&&ui.inventory.hidden){
    if(code==='partyBeacon'){event.preventDefault();if(!event.repeat&&roomWorld&&canPing())markPartyBeacon();return;}
    if(code==='animationMenu'){event.preventDefault();if(!event.repeat){cancelPing();openAnimationMenu();}return;}
    event.preventDefault();if(!event.repeat){holdKeyboard(event,'KeyG');startPing('keyboard');}return;
  }
  if (code === 'KeyE' && started && !event.repeat) {
    if (!ui.inventory.hidden) closeInventory(true);
    else if (ui.pause.hidden) openInventory();
    return;
  }
  if (code === 'Escape' && !ui.inventory.hidden) {
    event.preventDefault();
    closeInventory(true);
    return;
  }
  if (!ui.inventory.hidden) {
    if(code==='Tab'||code==='Enter'||code==='NumpadEnter'||(code==='Space'&&event.target?.closest?.('button')))return;
    if (code.startsWith('Digit')) {
      const digit = Number(code.slice(5));
      if (digit >= 1 && digit <= hotbarBlocks.length) selectBlock(digit - 1);
    }
    event.preventDefault();
    return;
  }
  if(code==='KeyF'||code==='KeyQ'||code==='throwStack'){
    if(playing&&(mode==='survival'||code!=='KeyF'&&canThrowHeld())){event.preventDefault();if(!event.repeat){if(code==='KeyF')swapHands();else {holdKeyboard(event,code);startThrow(event.code,code==='throwStack');}}}return;
  }
  if (code === 'Escape' && started && pointerLocked) {
    event.preventDefault();
    document.exitPointerLock();
    return;
  }
  if (code === 'Escape' && started && !pointerLocked) {
    event.preventDefault();
    pressed.clear();
    flightTap.reset();
    if (!ui.pause.hidden) {
      ui.pause.hidden = true;
      playing = true;
    } else {
      ui.pause.hidden = false;
      playing = false;
    }
    return;
  }
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) event.preventDefault();
  if (code === 'F3') {
    event.preventDefault();if(event.repeat)return;
    debugVisible = !debugVisible;
    ui.debug.hidden = !debugVisible;
    return;
  }
  if (code === 'F1') {
    event.preventDefault();if(event.repeat)return;
    hudVisible = !hudVisible;
    showGameHud(started);
    return;
  }
  if (code.startsWith('Digit')) {
    const digit = Number(code.slice(5));
    if (digit >= 1 && digit <= hotbarBlocks.length) selectBlock(digit - 1);
  }
  if (code === 'Space') jumpInput(event.repeat);
  if(platformDemo?.pilot&&helmLatches(platformDemo)&&started&&playing&&!liveWorldMenu()&&!pressed.has('AltLeft')){
    if((platformDemo.marine?['KeyW','KeyS']:['KeyW','KeyS','KeyA','KeyD']).includes(code)){
      event.preventDefault();
      if(!event.repeat)bumpHelm(platformDemo,code==='KeyW'||code==='KeyS'?'power':'turn',code==='KeyW'||code==='KeyD'?1:-1);
    }
  }
  if(code==='voicePushToTalk')return;
  holdKeyboard(event,code);
}

function handleKeyUp(event) {
  if(gameOptions.released('voicePushToTalk',event))stopFieldVoice();
  for(const [physical,entry] of heldKeyboard){
    const exact=physical===event.code;
    if(!exact&&!gameOptions.released(entry.action,event))continue;
    if(entry.code==='KeyG'){if(exact&&pressed.has('KeyG'))finishPing('keyboard');else cancelPing();}
    if(entry.code==='KeyQ'||entry.code==='throwStack'){if(exact)finishThrow(physical);else cancelThrow();}
    pressed.delete(entry.code);
    if(exact)heldKeyboard.delete(physical);
  }
}

function lockChanged() {
  pointerLocked = document.pointerLockElement === canvas;
  if(worldLoad)return;
  if(!pointerLocked){clearTraversal(traversal);cancelThrow();cancelWeaponUse();cancelBuildLine();if(!worldMap?.isOpen)cancelPing();}
  if(!pointerLocked&&npcOrderUnlockPending){npcOrderUnlockPending=false;return;}
  if(npcOrder.isOpen){if(pointerLocked)document.exitPointerLock();return;}
  if(!pointerLocked&&mapUnlockPending){mapUnlockPending=false;return;}
  if(worldMap?.isOpen||skillPanel.open){if(pointerLocked)document.exitPointerLock();return;}
  if(!pointerLocked&&chatUnlockPending){chatUnlockPending=false;return;}
  if(gameChat?.isOpen){if(pointerLocked)document.exitPointerLock();return;}
  if(roomRoster.dialog.open||vehiclePreviewDialog.open||avatarDialog.open||wheelDialog?.open){if(pointerLocked)document.exitPointerLock();return;}
  if(isDead()){if(pointerLocked)document.exitPointerLock();return;}
  if (touch?.enabled && !pointerLocked) return;
  if (pointerLocked) {
    mouseDragging = false;
    started = true;
    playing = true;
    ui.intro.hidden = true;
    ui.pause.hidden = true;

    showGameHud(true);
  } else if (started) {
    // Browsers may consume Escape to release pointer lock before JS sees it.
    leaveRigHelm(false);
    playing = false;
    pressed.clear();
    if(!liveWorldMenu()){closeRigPick(false);ui.pause.hidden=false;}
  }
}


function bindWorldPicker(){
  const form=document.querySelector('#new-world-form'),status=document.querySelector('#new-world-status');
  const seed=document.querySelector('#new-world-seed'),name=document.querySelector('#new-world-name');
  const dialog=document.querySelector('#world-delete-confirm'),message=document.querySelector('#world-delete-message');
  const holdButton=document.querySelector('#world-delete-hold'),exportThenDelete=document.querySelector('#world-export-delete'),exportStatus=document.querySelector('#world-export-delete-status');
  const deleteHold=bindHoldConfirm(dialog,holdButton,1000);
  const exportValidators={isBlock:id=>BLOCK_BY_ID.has(id),isItem:isKnownItem};
  let savingBeforeDelete=false;
  const sayExport=message=>{exportStatus.textContent=window.wildgridLocale?.translate(message)??message;exportStatus.hidden=!message;};
  const worldStatus=document.querySelector('#world-list-status');
  const pickers=['survival','creative'].map(mode=>[mode,document.querySelector('#world-select-'+mode),document.querySelector('#world-delete-'+mode)]);
  const originalDeletedKey=mode=>'wildgrid-original-world-deleted-'+mode+'-v1';
  const sync=([,list,button])=>{
    list.title=list.selectedOptions[0]?.title||'Original Wildgrid seed';
    button.disabled=list.selectedIndex<0||worldDeleting;
  };
  const selectionKey=mode=>"wildgrid-title-world-"+mode+"-v1";
  function remember([mode,list]){
    try{localStorage.setItem(selectionKey(mode),list.value);}catch{}
  }
  function remembered(mode,fallback){
    try{return localStorage.getItem(selectionKey(mode))??fallback;}catch{return fallback;}
  }
  let pending=null;
  function paint(){
    const rows=readSlots(localStorage);
    for(const picker of pickers){
      const [mode,list]=picker,current=remembered(mode,list.value);
      list.replaceChildren();
      const legacyKeys=[WORLD_SAVE_FIELDS[mode+'World'],WORLD_SAVE_FIELDS[mode+'Position']];
      const hasLegacy=legacyKeys.some(key=>[key,highlandsKey(key)].some(saveKey=>{
        const value=localStorage.getItem(saveKey);
        return value!==null&&value!=='null'&&value!=='[]';
      }));
      if(hasLegacy&&!localStorage.getItem(originalDeletedKey(mode)))list.append(new Option('Original world',''));
      for(const world of rows.filter(w=>w.mode===mode)){
        const opt=new Option(world.name,world.id);opt.title='Seed: '+world.seed+' / '+((world.generation===FRONTIER_TERRAIN)?'Default':world.generation===CITY_TERRAIN?'Abandoned City':(world.generation==='highlands-1024-v1'||world.generation==='highlands-1024-v2'||world.generation==='highlands-1024-v3')?'Default':(world.generation==='flat-v1'||world.generation==='flat-v2')?'Flat':world.generation==='cavern-lab-v3'?'Continents + Varied Caves':world.generation==='cavern-lab-v2'?'Cavern Lab: Open Caves':world.generation==='cavern-lab-v1'?'Cavern Lab':world.generation==='sky-ruins-v2'?'Sky Ruins (Rare)':world.generation==='sky-ruins-v1'?'Sky Ruins (Original)':world.generation==='continents-v1'?'Continents':world.generation?'Wide Regions':'Classic');list.append(opt);
      }
      if([...list.options].some(o=>o.value===current))list.value=current;
      else if(current)remember(picker);
      sync(picker);
    }
  }
  function repaint(){try{paint();}catch{worldStatus.textContent='The saved world list could not be read.';}}
  repaint();
  bindWorldEditor({blocked:()=>started||!!worldLoad||backupRestoring||worldDeleting,
    busy:on=>{backupRestoring=on;},settle:()=>mobChunkSession?.settle(),refresh:paint,
    remove:world=>{const picker=pickers.find(([mode])=>mode===world.mode);if(!picker)return;picker[1].value=world.id;remember(picker);sync(picker);picker[2].click();},
    validators:exportValidators});
  window.addEventListener('storage',event=>{if(event.storageArea===localStorage&&(event.key===null||event.key===WORLD_LIST_KEY||pickers.some(([mode])=>event.key===selectionKey(mode)||event.key===originalDeletedKey(mode))))repaint();});
  for(const picker of pickers){
    const [mode,list,button]=picker;
    list.addEventListener('change',()=>{remember(picker);sync(picker);});
    button.addEventListener('click',()=>{
      if(list.selectedIndex<0||started||worldLoad||backupRestoring||worldDeleting||dialog.open)return;
      try{pending=list.value?readSlots(localStorage).find(world=>world.id===list.value&&world.mode===mode):{id:'',mode,name:'Original world ('+mode+')'};}catch{repaint();return;}
      if(!pending){repaint();return;}
      message.textContent='Permanently delete “'+pending.name+'” and its saved progress from this browser? Other worlds and exported backups will not change.';
      deleteHold.reset();sayExport('');dialog.returnValue='';
      dialog.showModal();
    });
  }
  dialog.addEventListener('close',()=>{
    const choice=pending;pending=null;
    if(deleteHold.consume()&&dialog.returnValue==='delete')void removeConfirmedWorld(choice);
  });
  dialog.addEventListener('cancel',event=>{if(savingBeforeDelete)event.preventDefault();});
  exportThenDelete.addEventListener('click',async()=>{
    const choice=pending;
    if(!choice||!dialog.open||started||worldLoad||backupRestoring||worldDeleting)return;
    savingBeforeDelete=backupRestoring=true;deleteHold.reset();
    const buttons=[...dialog.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
    let saved=false;
    try{
      const filename=worldBackupFilename(choice);
      const supported=typeof window.showSaveFilePicker==='function';
      // Call the picker while activation from the user's click is still live.
      const handle=supported?await window.showSaveFilePicker({suggestedName:filename,types:[{description:'World backup',accept:{'application/json':['.json']}}]}):null;
      const blob=await worldExportBlob(choice,()=>mobChunkSession?.settle(),exportValidators);
      if(!handle){downloadWorldExport(blob,filename);sayExport('Backup download started. Check the file before deleting.');}
      else{
        const out=await handle.createWritable();
        try{await out.write(blob);await out.close();}
        catch(error){try{await out.abort();}catch{}throw error;}
        saved=true;
      }
    }catch(error){sayExport(error?.name==='AbortError'?'Export cancelled. World kept.':'Backup could not be saved. World kept.');}
    finally{savingBeforeDelete=backupRestoring=false;buttons.forEach(b=>b.disabled=false);}
    if(saved&&dialog.open&&pending===choice){dialog.close('exported');await removeConfirmedWorld(choice);}
  });
  async function removeConfirmedWorld(choice){
    if(!choice||started||worldLoad||backupRestoring||worldDeleting)return;
    worldDeleting=true;pickers.forEach(sync);
    try{
      const mobKey=MOB_SAVE_KEYS[choice.mode];
      const keys=choice.id?[slotKey(choice.id,mobKey)]:[mobKey,highlandsKey(mobKey)];
      if(keys.includes(mobChunkSession?.world)){
        await mobChunkSession.settle();
        wildlife.setPersistence(null);mobChunkSession=null;
      }
      await replaceMobWorlds(keys.map(key=>[key,null]));
      if(choice.id)removeSlot(localStorage,choice.id);
      else{
        for(const [field,key] of Object.entries(WORLD_SAVE_FIELDS)){
          if(field.replace(/^highlands_/,'').startsWith(choice.mode))localStorage.removeItem(key);
        }
        localStorage.removeItem('wildgrid-'+(choice.mode==='survival'?'coop-id':'creative-coop-id')+'-v1');
        for(const key of worldCardKeys('',choice.mode))localStorage.removeItem(key);
        localStorage.setItem(originalDeletedKey(choice.mode),'1');
      }
      const nk=NPC_SAVE_KEYS[choice.mode],scopes=choice.id?[slotKey(choice.id,nk)]:[nk,highlandsKey(nk)];
      for(const scope of scopes)void clearNpcLookScope(scope).catch(()=>{});
      worldStatus.textContent='Deleted “'+choice.name+'”.';
    }catch{worldStatus.textContent='Could not delete this world. Check browser storage and try again.';}
    finally{worldDeleting=false;repaint();document.querySelector('#title-world-list').focus({preventScroll:true});}
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();if(started||worldLoad||backupRestoring||worldDeleting)return;
    if(!atlasTexture){status.textContent='Wait for the world to finish loading.';return;}
    try{
      const choice=newSlot(localStorage,document.querySelector('#new-world-mode').value,name.value,seed.value,globalThis.crypto,document.querySelector('#new-world-terrain').value);
      paint();
      const picker=pickers.find(([mode])=>mode===choice.mode);
      picker[1].value=choice.id;remember(picker);sync(picker);
      status.textContent='Seed: '+choice.seed;
      form.reset();startWorld(choice.mode,choice.id);
    }catch(error){status.textContent=error?.message||'Could not create the world.';}
  });
}

function bindWorldBackups(){
  const download=document.querySelector('#backup-download'),input=document.querySelector('#backup-file');
  const restore=document.querySelector('#backup-restore'),cancel=document.querySelector('#backup-cancel'),status=document.querySelector('#backup-status');
  const importDialog=document.querySelector('#world-import-dialog'),exportStatus=document.querySelector('#backup-export-status');
  let pending=null, generation=0;
  function clear(){
    pending=null;generation++;restore.hidden=true;input.value='';
  }
  for(const opener of document.querySelectorAll('[data-world-import]'))opener.addEventListener('click',()=>{
    if(started||worldLoad||worldDeleting||backupRestoring||importDialog.open)return;
    clear();status.textContent='';importDialog.showModal();input.focus({preventScroll:true});input.click();
  });
  cancel.addEventListener('click',()=>{if(!backupRestoring)importDialog.close();});
  importDialog.addEventListener('cancel',e=>{if(backupRestoring)e.preventDefault();});
  importDialog.addEventListener('close',()=>{clear();status.textContent='';});
  download.addEventListener('click',async()=>{
    if(started||worldDeleting||download.disabled)return;
    download.disabled=true;
    try {
      await mobChunkSession?.settle();
      let archives;try{archives=await exportMobWorlds();}catch(e){if(mobChunkSession?.ready)throw e;}
      if(started)return;
      const source=makeBackup(localStorage,archives),blob=new Blob([source],{type:'application/json'});
      if(blob.size>BACKUP_LIMIT)throw Error('Save is too large to export in this version.');
      validateBackup(source,{isBlock:id=>BLOCK_BY_ID.has(id),isItem:isKnownItem});
      const url=URL.createObjectURL(blob),link=document.createElement('a');
      link.href=url;link.download='wildgrid-worlds-'+new Date().toISOString().slice(0,10)+'.json';
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
      exportStatus.textContent='Backup exported. Keep the JSON with your game folder.';
    }catch(e){exportStatus.textContent=e.message||'Unable to export this backup.';}
    finally{download.disabled=false;}
  });
  input.addEventListener('change',async()=>{
    if(started)return;
    const file=input.files?.[0];clear();
    if(!file)return;
    const request=generation;
    try{
      if(file.size>BACKUP_LIMIT)throw Error('Backup is larger than 4 MiB.');
      const source=await file.text();
      if(generation!==request||started)return;
      pending=validateBackup(source,{isBlock:id=>BLOCK_BY_ID.has(id),isItem:isKnownItem});
      restore.hidden=false;
      status.textContent='Valid backup. Restoring replaces matching save sections in this browser.';
      restore.focus();
    }catch(e){if(generation===request)status.textContent=e.message||'Could not read this backup.';}
  });
  restore.addEventListener('click',async()=>{
    if(!importDialog.open||started||worldLoad||worldDeleting||!pending||restore.disabled)return;
    const rows=pending,changed=new Map(rows.filter(([key])=>key.endsWith(MOB_SAVE_KEYS.creative)||key.endsWith(MOB_SAVE_KEYS.survival)).map(([key])=>[key,null]));
    for(const [key,records] of rows.mobChunks??[])changed.set(key,records);
    backupRestoring=restore.disabled=cancel.disabled=input.disabled=true;
    let undo=null;
    try{
      await mobChunkSession?.settle();
      if(changed.size){
        let live;try{live=await exportMobWorlds();}catch(e){if(rows.mobChunks?.size)throw e;}
        if(live){await replaceMobWorlds(changed);undo=[...changed.keys()].map(key=>[key,live.get(key)??null]);}
      }
      restoreBackup(localStorage,[...rows,...[...changed.keys()].map(key=>[key+':chunk-journal',null])]);
    }catch{
      if(undo)try{await replaceMobWorlds(undo);}catch{}
      status.textContent='Restore failed. Check available browser storage and try again.';return;
    }finally{backupRestoring=restore.disabled=cancel.disabled=input.disabled=false;}
    clear();status.textContent='Backup restored. Reloading game...';
    try{sessionStorage.setItem('wildgrid-open-worlds-after-import','1');}catch{}
    location.reload();
  });
  for(const selector of ['#survival-enter-button','#enter-button']){
    document.querySelector(selector).addEventListener('click',()=>{clear();status.textContent='';});
  }
}
const quickWheel=document.querySelector('#quick-wheel');
function bindQuickWheel(){
  const list=document.querySelector('#quick-wheel-items');
  const launch=document.querySelector('#quick-menu-launch');
  const close=document.querySelector('#quick-wheel-close');
  let relock=false,wasPlaying=false;
  const click=id=>()=>document.getElementById(id).click();
  const pause=()=>{playing=false;ui.pause.hidden=false;touch?.sync();};
  const options=()=>document.querySelector(started?'#pause-panel .open-options-button':'#title-navigation .open-options-button').click();
  function paint(secondary=false){
    const entries=secondary?[
      ['players','Players',click('room-players-launch'),Boolean(roomWorld)],['waypoints','Waypoints',()=>worldMap.show('pins')],
      ['swap','Swap Hands',swapHands,mode==='survival'],
      ['drop','Drop Item',()=>throwHeld(false),mode==='survival'],['camera','Camera',cycleView],
      ['appearance','Appearance',click('global-model-button')],['back','Back',()=>paint(false)],
    ]:[
      ['inventory','Inventory',()=>openInventory()],['options','Options',options],
      ['map','Map',()=>worldMap.show('map')],
      ['skills','Skills',openSkills,mode==='survival'],['vehicles','Vehicles',openVehiclePreview],
      ['chat','Chat',click('game-chat-launch')],
      ['pause','Pause',pause],['more','More',()=>paint(true)],
    ];
    const available=entries.filter(entry=>entry[3]!==false);
    list.replaceChildren(...available.map(([icon,label,run],index)=>{
      const angle=index*2*Math.PI/available.length;
      const button=document.createElement('button');
      button.type='button';
      const graphic=document.createElementNS('http://www.w3.org/2000/svg','svg');
      graphic.setAttribute('aria-hidden','true');
      const use=document.createElementNS(graphic.namespaceURI,'use');
      use.setAttribute('href','./assets/quick-menu.svg#'+icon);
      graphic.append(use);
      const caption=document.createElement('span');caption.textContent=label;
      const content=document.createElement('span');
      content.className='wheel-label';content.append(graphic,caption);button.append(content);
      const half=Math.PI/available.length;
      const point=(a,r)=>(50+r*Math.sin(a)).toFixed(3)+'% '+(50-r*Math.cos(a)).toFixed(3)+'%';
      const arc=Array.from({length:25},(_,i)=>angle-half+i*half/12);
      const outline=[...arc.map(a=>point(a,49.7)),...arc.reverse().map(a=>point(a,20))];
      button.style.clipPath='polygon('+outline.join(',')+')';
      button.style.setProperty('--wheel-x',50+36*Math.sin(angle)+'%');
      button.style.setProperty('--wheel-y',50-36*Math.cos(angle)+'%');
      button.addEventListener('click',()=>{
        if(label==='More'||label==='Back'){run();return;}
        finish(run);
      });
      return button;
    }));
    list.firstElementChild?.focus({preventScroll:true});
  }
  function finish(action){
    if(!quickWheel.open)return;
    quickWheel.close();
    playing=wasPlaying&&started;
    action?.();
    touch?.sync();
    if(relock&&playing&&ui.pause.hidden&&!liveWorldMenu())requestPointer();
    else if(!started)launch.focus();
  }
  function show(){
    if(quickWheel.open){finish();return;}
    if(!started||worldLoad||loadScreen.isOpen||liveWorldMenu()||!ui.pause.hidden||isDead())return;
    wasPlaying=playing;relock=pointerLocked;
    quickWheel.showModal();paint();
    playing=false;pressed.clear();stopMining();touch?.sync();
    if(pointerLocked)document.exitPointerLock();
  }
  launch.addEventListener('click',show);
  close.addEventListener('click',()=>finish());
  quickWheel.addEventListener('cancel',event=>{event.preventDefault();finish();});
  document.addEventListener('keydown',event=>{
    if(!gameOptions.matches('quickMenu',event)||event.repeat||event.target?.closest('input,textarea,select,[contenteditable]'))return;
    if(!started||!quickWheel.open&&(liveWorldMenu()||!ui.pause.hidden))return;
    event.preventDefault();event.stopImmediatePropagation();show();
  },true);
}

function installControls() {
  paintKeyboardMode();
  paintBindLabels();
  bindWorldBackups();bindFurnace();bindChest();bindAvatarMenu();bindWorldPicker();bindCreativeCatalog();

  installGameChat();
  installWorldMap();
  bindQuickWheel();
  wgBindWorldTopbar({
  active(id){
    if(id==='inventory')return !ui.inventory.hidden;
    if(id==='map')return Boolean(worldMap?.isOpen);
    if(id==='skills')return skillPanel.open;
    return quickWheel.open;
  },
  keyName:action=>gameOptions.keyName(action),
  open(id){
    if(!started||worldLoad||loadScreen.isOpen||isDead()||debugFlight||document.querySelector('dialog[open]'))return;
    const inventory=!ui.inventory.hidden,map=Boolean(worldMap?.isOpen),skills=skillPanel.open;
    if(!inventory&&!map&&!skills&&liveWorldMenu())return;
    const hadLock=pointerLocked||mapRelock||skillRelock;
    if(id==='inventory'&&inventory){closeInventory(true);touch?.sync();return;}
    if(id==='map'&&map){worldMap.hide();return;}
    if(id==='skills'&&skills){closeSkills();return;}
    if(id==='skills'&&mode!=='survival')return;
    if(inventory)closeInventory(false);
    if(map)worldMap.hide(false);
    if(skills)closeSkills(false);
    ui.pause.hidden=true;pressed.clear();playing=true;
    if(id==='inventory')openInventory();
    else if(id==='map'){worldMap.show('map');if(worldMap.isOpen&&hadLock)mapRelock=true;}
    else if(id==='skills'){openSkills();if(skillPanel.open&&hadLock)skillRelock=true;}
    else if(id==='more')document.querySelector('#quick-menu-launch').click();
    touch?.sync();
  }
});
  touch = createTouchControls(canvas, {
    state: () => ({started, playing, survival:mode==='survival',action:actionStyle(),third:viewMode!==0,locked:!!actionLock,dodgeReady:player.grounded&&actionDodge.cooldown<=0,canStack:!debugFlight&&!!currentTarget&&!currentTarget.platform&&isChest(getBlock(currentTarget.x,currentTarget.y,currentTarget.z)?.type), menu: npcOrder.isOpen || quickWheel.open || skillPanel.open || worldMap?.isOpen || gameChat?.isOpen || avatarDialog.open || !ui.inventory.hidden || !ui.pause.hidden || animationMenu.open || gameOptions.isOpen}),
    skills:openSkills,
    dodge:startActionDodge,lock:toggleActionLock,
    look: (dx,dy) => { const sens=.004*gameOptions.values.sensitivity/100;const look=rigPick?.camera??player;look.yaw+=dx*sens;look.pitch=clampLookPitch(look.pitch-dy*sens*(gameOptions.values.invertY?-1:1));updateTarget(); },
    jump:()=>jumpInput(),
    break: () => { updateTarget(); breakTarget(); updateTarget(); },
    startBreak: () => {if(mode==='survival')startMining();else{updateTarget();breakTarget();updateTarget();}},
    endBreak: stopMining,
    keyboardBreak: () => {if(mode!=='survival'){updateTarget();breakTarget();updateTarget();}else if(miningHeld)stopMining();else startMining();},
    interact:()=>tryNpcGoConfirm()||tryNpcOrder(),startUse:startWeaponUse,finishUse:finishWeaponUse,cancelUse:cancelWeaponUse,
    place: () => { updateTarget(); placeSelected(); updateTarget(); },
    inventory: openInventory,
    offhand: swapHands,drop: ()=>throwHeld(false),startThrow:()=>startThrow('touch'),finishThrow:()=>finishThrow('touch'),cancelThrow,quickStack:stackIntoAimedChest,
    view: cycleView,
    pause: () => { pressed.clear();playing=false;ui.pause.hidden=false;touch.sync(); },
  });
  offhandHud.addEventListener('click',swapHands);
  refreshSound();
  soundButton.addEventListener('click',toggleSound);
  footstepSlider.value=footstepVolume;
  const showFootstepVolume=()=>{footstepLabel.value=footstepVolume?footstepVolume+'%':'Off';};
  showFootstepVolume();
  footstepSlider.addEventListener('input',()=>{
    footstepVolume=footstepSlider.valueAsNumber;
    showFootstepVolume();
    try{localStorage.setItem('wildgrid-footstep-volume',String(footstepVolume));}catch{}
  });
  glideTestButton.addEventListener('click',launchGlideTest);
  cpmElytra.addEventListener('change',paintGlideTest);paintGlideTest();
  // Resume only on a user gesture; this also handles browsers that suspend a tab.
  window.addEventListener('pointerdown',()=>{if(started)foley.unlock();},{passive:true});
  handButton.addEventListener('click',toggleEmptyHand);
  paintCpmLook();
  cpmMenuWidth.onclick=()=>sizeAnimationMenu('width');cpmMenuMinimize.onclick=()=>sizeAnimationMenu('minimize');
  cpmLook.addEventListener('click',()=>{cpmWorldLight=!cpmWorldLight;paintCpmLook();
    try{localStorage.setItem('minecraft-web-cpm-world-light',cpmWorldLight?'on':'off');}catch{}
  });
  ui.viewButton.addEventListener('click', cycleView);
  orbitZoomButton.addEventListener('click',toggleOrbitZoom);paintOrbitZoom();
  orbitFacingButton.addEventListener('click',toggleOrbitFacing);paintOrbitFacing();
  document.querySelectorAll('.choose-model-button').forEach(button => button.addEventListener('click', () => ui.modelFile.click()));
    void bindModelLibrary(document.querySelectorAll('.library-model-picker:not(.room-upload-picker)'), name => void openModelFile(null, name));
  posePicker.addEventListener('click',()=>{gameOptions.close();openAnimationMenu();});
  document.querySelector('[data-options-appearance]').addEventListener('click',()=>{gameOptions.close();openAvatarMenu();});
  animationSearch.addEventListener('input',paintAnimationMenu);
  animationSearch.addEventListener('keydown',e=>{
    if(e.code==='Enter'||e.code==='ArrowDown'){
      e.preventDefault();const first=animationList.querySelector('button');
      if(e.code==='Enter')first?.click();else first?.focus();
    }
  });
  installAnimationDrag();animationReset.addEventListener('click',resetAllAnimations);
  document.querySelector('#cpm-menu-reset-pose').onclick=()=>{changeModelAnimation(-1);playerModel?.resetPlayback?.();paintAnimationMenu();};
  cpmUi['menu-sort'].onchange=cpmUi['menu-folders'].onchange=paintAnimationMenu;
  for(const name of ['properties','tuning'])cpmUi['menu-'+name].onclick=()=>showCpmPane(cpmUi[name].hidden?name:null);
  cpmUi['tune-rule'].onchange=()=>paintCpmTuning(false);
  cpmUi['tune-reset'].onclick=()=>{
    const r=playerModel?.conditionTuning?.[Number(cpmUi['tune-rule'].value)];
    if(!r)return;
    playerModel.tuneCondition(r.identity,null,null);paintCpmTuning(false);
  };
  for(const action of ['save','load','delete'])document.querySelector('#cpm-profile-'+action).onclick=()=>setCpmProfile(action);
  document.querySelector('#cpm-property-defaults').onclick=()=>setCpmProfile('defaults');
  document.querySelector('#cpm-menu-close').addEventListener('click',closeAnimationMenu);
  animationMenu.addEventListener('cancel',e=>{e.preventDefault();closeAnimationMenu();});
  const roomFile=document.querySelector('#room-avatar-file'), roomSelect=document.querySelector('#room-model-select'), roomUse=document.querySelector('#room-model-use');
  const roomSave=document.querySelector('#room-model-download');
  roomSelect.addEventListener('change',()=>{roomUse.disabled=roomSave.disabled=!roomSelect.value;});
  roomSave.addEventListener('click',async()=>{
    const room=roomWorld, model=roomPickerRows.find(v=>v.model===roomSelect.value);
    if(!room||!model||roomSave.disabled)return;
    roomSave.disabled=true;
    const controller=new AbortController();
    try{
      const file=await room.fetchSharedModel(model.model,controller.signal);
      if(roomWorld!==room||!roomPickerRows.some(v=>v.model===model.model))return;
      const url=URL.createObjectURL(file),link=document.createElement('a');
      link.download=model.name;link.href=url;document.body.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      showToast('Saving '+model.name);
    }catch{showToast('File unavailable. Refresh the room model list.');}
    finally{roomSave.disabled=!roomSelect.value;}
  });
  roomUse.addEventListener('click',()=>{
    const model=roomPickerRows.find(v=>v.model===roomSelect.value);
    if(model)void openModelFile(null,model.model,false,model.name);
  });
  document.querySelector('#room-model-refresh').addEventListener('click',refreshRoomModelPicker);
  document.querySelector('#room-model-remove').addEventListener('click',async()=>{
    const room=roomWorld, mine=roomPickerRows.find(v=>v.owner===room?.member);
    if(!room||!mine)return;
    try{
      await room.discardModel(mine.model);
      if(roomWorld!==room)return;
      if(sharedLibraryModel===mine.model)restoreDefaultAppearance({cancelLoad:false});
      void refreshRoomModelPicker();showToast('Your shared upload was removed from this room.');
    }catch{showToast('Could not remove the shared upload.');}
  });
  document.querySelector('#share-avatar-file').addEventListener('click',()=>{
    if(!roomWorld)return;
    if(roomWorld.uploadWait()>0){
      const message='Wait '+Math.ceil(roomWorld.uploadWait()/1000)+' s before sharing another model.';
      ui.modelStatuses.forEach(status=>{status.textContent=message;});showToast(message);return;
    }
    roomFile.click();
  });
  roomFile.addEventListener('change',()=>{
    const file=roomFile.files?.[0];roomFile.value='';
    if(file)void openModelFile(file,'',true,'',!document.querySelector('#equip-shared-upload').checked);
  });
  ui.modelFile.addEventListener('change', () => {
    const file = ui.modelFile.files?.[0];
    ui.modelFile.value = '';
    void openModelFile(file);
  });
  ui.enter.addEventListener('click', () => startWorld('creative',document.querySelector('#world-select-creative').value));
  document.querySelector('#survival-enter-button').addEventListener('click',()=>startWorld('survival',document.querySelector('#world-select-survival').value));
  document.querySelector('#return-title').addEventListener('click',returnToTitle);
  document.querySelector('#death-title').addEventListener('click',returnToTitle);
  respawnButton.addEventListener('click',respawn);
  document.querySelectorAll('.open-options-button').forEach(button=>button.addEventListener('click',()=>gameOptions.open()));
  document.querySelector('#pause-multiplayer').addEventListener('click',()=>{if(!ui.multiplayer.open)ui.multiplayer.showModal();});
  document.querySelector('#pause-multiplayer-back').addEventListener('click',()=>ui.multiplayer.close());
  ui.resume.addEventListener('click', () => {
    ui.pause.hidden = true;
    playing = true;
    requestPointer();
  });
  ui.closeInventory.addEventListener('click', () => closeInventory(true));
  ui.inventory.addEventListener('click', (event) => {
    if (event.target === ui.inventory) closeInventory(true);
  });
  canvas.addEventListener('click', () => {
    if (started && playing && !pointerLocked && !touch.enabled) {
      ui.pause.hidden = true;
      playing = true;
      requestPointer();
    }
  });
  document.addEventListener('contextmenu',event=>{
    if(event.target===canvas||started&&!event.target?.closest?.('input,textarea,[contenteditable=true]'))event.preventDefault();
  });
  canvas.addEventListener('auxclick',event=>{if(started&&event.button===1)event.preventDefault();});
  canvas.addEventListener('mousedown', (event) => {
    if(rigPick&&playing&&!touch.enabled&&(event.button===0||event.button===2)){
      event.preventDefault();rigPickAction(event.button===0?'a':'b');return;
    }
    if(started&&event.button===1){event.preventDefault();if(!touch.enabled&&!rigPick)pickTargetBlock();return;}
    if (!started || !playing || touch.enabled) return;
    if(event.button===2&&!event.shiftKey&&(tryNpcGoConfirm()||tryNpcOrder())){event.preventDefault();return;}
    if(event.button===2&&startWeaponUse(event.shiftKey)){event.preventDefault();return;}
    if(event.button===0&&(weaponUse||lineDrag)){event.preventDefault();return;}
    if(event.button===2){event.preventDefault();placeSelected(true);return;}
    if(mode==='survival'&&event.button===0){
      const direct=!pointerLocked&&!isDead()?dropAtCursor(event):null;
      if(direct){stopMining();pendingDropClick=direct.item;dropClickUsesCursor=true;}else startMining(!pointerLocked);
      if(!pointerLocked){mouseDragging=true;dragMoved=false;}
      event.preventDefault();return;
    }
    if (!pointerLocked) {
      if (event.button === 0) {
        mouseDragging = true;
        dragMoved = false;
      }
      return;
    }
    if (event.button === 0){updateTarget();breakTarget();}
  });
  document.addEventListener('mouseup', (event) => {
    if(event.button===2&&traversal.rope){traversal.rope=null;return;}
    if(event.button===2&&weaponUse){finishWeaponUse();return;}
    if(event.button===2&&finishBuildDrag()){event.preventDefault();return;}
    if(event.button===0&&mode==='survival'){
      if(playing&&pendingDropClick&&!dragMoved){const item=pendingDropClick;updateTarget();
        const aimed=dropClickUsesCursor?dropAtCursor(event):currentDrop;
        if(aimed?.item===item)drops.collectAt(item,player);updateTarget();}
      if(playing&&pendingMobClick&&!dragMoved){updateTarget();if(currentMob?.mob===pendingMobClick)strikeMob(pendingMobClick);updateTarget();}
      stopMining();mouseDragging=false;return;
    }
    if (event.button !== 0 || !mouseDragging) return;
    if (!dragMoved) breakTarget();
    mouseDragging = false;
  });
  window.addEventListener('blur',()=>{cancelWeaponUse();cancelBuildLine();});
  document.addEventListener('pointerlockchange', lockChanged);
  document.addEventListener('pointerlockerror', () => showToast('Pointer capture unavailable · drag to look'));
  document.addEventListener('mousemove', (event) => {
    if (npcOrder.isOpen || worldMap?.isOpen || gameChat?.isOpen || touch.enabled || (!pointerLocked && !mouseDragging&&!lineDrag)) return;
    if (mouseDragging && (Math.abs(event.movementX) + Math.abs(event.movementY) > 1)) { dragMoved=true;if(mode==='survival')stopMining(); }
    if(lineDrag&&!(event.buttons&2))cancelBuildLine();
    const sens=.0022*gameOptions.values.sensitivity/100;
    const look=rigPick?.camera??player;
    look.yaw += event.movementX*sens;
    look.pitch = clampLookPitch(look.pitch-event.movementY*sens*(gameOptions.values.invertY?-1:1));
  });
  document.addEventListener('keydown',event=>{
    if(event.code!=='KeyA'||!(event.ctrlKey||event.metaKey)||event.altKey||event.shiftKey)return;
    const target=event.target;
    if(target?.isContentEditable||target?.closest?.('input,textarea'))return;
    event.preventDefault();
  },{capture:true});
  document.addEventListener('keydown', handleKeyDown);
  document.addEventListener('keyup', handleKeyUp);
  window.addEventListener('blur', () => {stopFieldVoice();heldKeyboard.clear();finishCoreWarp();cancelPing();cancelThrow();pressed.clear();flightTap.reset();stopMining();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFieldVoice();heldKeyboard.clear();cancelBuildLine();cancelPing();cancelThrow();stopMining();paintKeyboardMode();}});
  window.addEventListener('wheel', (event) => {
    if(lineDrag&&buildDragReady()&&event.deltaY){
      event.preventDefault();
      lineDrag.heightOffset=Math.max(1-lineDrag.sideLimit,Math.min(lineDrag.sideLimit-1,lineDrag.heightOffset-Math.sign(event.deltaY)));
      updateTarget();refreshBuildGuide();return;
    }
    if (!started || worldMap?.isOpen || gameChat?.isOpen || isDead() || !ui.inventory.hidden || !ui.pause.hidden) return;
    if(!event.deltaY)return;
    const v=platformDemo;
    if((pressed.has('AltLeft')||event.altKey&&keyBindings().helmFreeLook==='AltLeft')&&v?.assembled&&v.pilot&&!debugFlight&&!liveWorldMenu()){
      event.preventDefault();
      if(helmCamera?.rig!==v)helmCamera={rig:v,zoom:null,distance:null,forced:false};
      helmCamera.zoom=stepHelmZoom(v,helmCamera.zoom,event.deltaY);helmCamera.forced=true;
      return;
    }
    selectBlock(selectedSlot + (event.deltaY > 0 ? 1 : -1));
  }, { passive: false });
}

function roomNameOccluded(from,to){
  const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2],d=Math.hypot(dx,dy,dz);
  let lastX,lastY,lastZ;
  for(let t=.3;t<d-.35;t+=.38){
    const f=t/d,x=Math.floor(from[0]+dx*f),y=Math.floor(from[1]+dy*f),z=Math.floor(from[2]+dz*f);
    if(x===lastX&&y===lastY&&z===lastZ)continue;
    lastX=x;lastY=y;lastZ=z;
    const block=getBlock(x,y,z),m=BLOCK_BY_ID.get(block?.type);
    if(solidBlock(block)&&!m?.partial&&!m?.cutout)return true;
  }
  return false;
}

function renderBlockBreak(x,y,z,type,normal,moving=false){
  if(!(moving?[x,y,z].every(Number.isFinite):validRoomCell(x,y,z))||!BLOCK_BY_ID.has(type)||!Array.isArray(normal)||normal.length!==3||
    !normal.every(v=>Number.isInteger(v)&&Math.abs(v)<=1)||normal.reduce((n,v)=>n+Math.abs(v),0)>1)return;
  const distance=Math.hypot(x+.5-player.x,y+.5-player.y,z+.5-player.z);
  if(distance>28)return;
  const quality=gameOptions.values.debrisQuality;
  const low=quality==='low'||quality==='auto'&&touch?.enabled;
  const count=quality==='off'?0:distance>19?4:distance>10?low?5:8:low?8:18;
  if(count){
    const before=measureFrame?performance.now():0;
    const face=FACE_LIST.find(f=>f.delta.every((value,i)=>value===normal[i]))?.name??'top';
    const uv=tileCoordinates(BLOCK_BY_ID.get(type)?.rock??textureForFace(type,face));
    fragments.burst({x,y,z,type},uv,tintFor(type),normal,count,low?80:180);
    if(measureFrame)debrisMs+=performance.now()-before;
  }
  foley.play('break',type);
}
function playRoomableBreak(x,y,z,type,previous){
  const normal=previous?[previous.x-x,previous.y-y,previous.z-z]:[0,0,0];
  if(normal.reduce((n,v)=>n+Math.abs(v),0)>1)normal.fill(0);
  renderBlockBreak(x,y,z,type,normal);
  roomWorld?.publishBreak([x,y,z,type,normal]);
}
function validRoomCell(x,y,z){
  return Number.isSafeInteger(x)&&Math.abs(x)<1e6&&Number.isSafeInteger(z)&&Math.abs(z)<1e6&&Number.isInteger(y)&&inBuildRange(y);
}
function applyRoomRows(rows){
  if(!roomWorld||roomWorld.isHost)return;
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==4)continue;
    const [x,y,z,id]=row;
    if(validRoomCell(x,y,z)&&(id===null||BLOCK_BY_ID.has(id)))world.edit(x,y,z,id);
  }
}
let pendingSurvivalEdit=null,survivalEditSeq=0;
let guestStation=null,guestStationReply=null,guestStationNext=0,guestSettlement=null,guestStationView=null,guestQuickChest=null;
const chestViewers=createChestViewerLock();
function beginGuestQuickChest(hit){
  if(guestQuickChest||guestStationReply||survival.roomTransfer){showToast('Wait for the current transfer.');return;}
  guestQuickChest={pos:[hit.x,hit.y,hit.z],state:null,next:9,moved:0,pending:null};
  guestStationNext=0;tickGuestStation(performance.now());
}
function endGuestQuickChest(reason){
  const q=guestQuickChest;if(!q)return;
  guestQuickChest=null;
  showToast(q.moved?'Stored '+q.moved+' matching items':reason??'No matching items could be stored.');
  if(q.moved)foley.play('place','oak_planks',.35);
}
function stepGuestQuickChest(){
  const q=guestQuickChest;if(!q)return;
  if(!q.state){
    guestStationSend(guestStationPacket(q,'quickRead',0,null,null),{quick:q});
    return;
  }
  const known=new Set(q.state.slots.filter(Boolean).map(s=>s.id));
  while(q.next<survival.slots.length){
    const i=q.next++,s=survival.slots[i];
    if(!s||survival.isLocked(i)||!known.has(s.id))continue;
    const token=stationToken(),stack={...s};
    if(!survival.beginRoomTransfer(token,'put',i,stack))continue;
    q.pending=token;
    if(!guestStationSend(guestStationPacket(q,'quickPut',0,stack,token),{quick:q,token})){
      survival.completeRoomTransfer(token,null);endGuestQuickChest('Could not reach the host.');
    }
    return;
  }
  endGuestQuickChest();
}
const guestStationRoot=document.querySelector('#room-station-panel');
const stationToken=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
function saveGuestProgress(){if(inRoomSave()){survival.save();if(mode==='survival'){mastery.save();vitals.save();saveDrops(true);}}}
function closeGuestStation(){
  if(!guestStation)return;
  if(guestStationReply?.poll&&guestStationReply.view===guestStation)guestStationReply=null;
  if(guestStation.kind==='chest'&&roomWorld&&!roomWorld.isHost)
    roomWorld.edit(['station',0,0,0,'close',0,null,null],++survivalEditSeq);
  if(guestStation.kind==='chest')clearChestTransferBadges();
  guestStation=null;guestStationRoot.hidden=true;guestStationView?.reset();
}
function guestStationSend(packet,meta={}){
  if(guestStationReply||!roomWorld||roomWorld.isHost)return false;
  const n=++survivalEditSeq;
  if(!roomWorld.edit(packet,n))return false;
  guestStationReply={n,at:performance.now(),...meta};return true;
}
function tickGuestStation(now){
  if(!roomWorld||roomWorld.isHost||!started||now<guestStationNext)return;
  guestStationNext=now+(guestQuickChest?120:700);
  if(guestStationReply){
    if(now-guestStationReply.at<3500)return;
    guestStationReply=null;
  }
  const transfer=survival.roomTransfer;
  if(transfer){
    if(guestSettlement?.token===transfer.token){
      if(survival.completeRoomTransfer(transfer.token,guestSettlement.result))guestSettlement=null;
    }else guestStationSend(['station',0,0,0,'recover',0,null,transfer.token],{token:transfer.token,recovery:true});
    return;
  }
  if(guestQuickChest){stepGuestQuickChest();return;}
  if(guestStation?.rev!=null&&platformDemo?.roomRevision!==guestStation.rev){closeInventory(true);return;}
  if(guestStation)guestStationSend(guestStationPacket(guestStation,'read',0,null,null),{view:guestStation,poll:true});
}
function guestStationPacket(view,op,index,stack,token){
  const v=['station',...view.pos,op,index,stack,token];if(view.rev!=null)v.push(view.rev);return v;
}
function openGuestStation(target,kind){
  if(!target||!ui.inventory.hidden)return;
  if(guestQuickChest){showToast('Wait for Quick Stack to finish.');return;}
  guestStationView??=createRoomStationPanel(guestStationRoot,{slots:()=>survival.slots,isLocked:i=>survival.isLocked(i),label:describeItem,drawIcon:drawItemIcon,transfer:sendGuestStationTransfer});
  const v=target.platform,b=target.cell;
  if(v&&(!v.roomRevision||!b))return;
  openInventory(2,null,null,null,v);
  if(ui.inventory.hidden)return;
  document.querySelector('#platform-cargo').hidden=true;
  survival.unmount();survivalPanel.hidden=true;pocketTabs.hidden=true;fieldControls.hidden=true;
  guestStation={pos:b?[b.x,b.y,b.z]:[target.x,target.y,target.z],rev:v?.roomRevision,state:null,kind};
  guestStationRoot.hidden=false;
  document.querySelector('#inventory-title').textContent=kind==='chest'?'Shared Chest':'Shared Furnace';
  guestStationView.set(null,false);guestStationNext=0;tickGuestStation(performance.now());
}
function sendGuestStationTransfer(index,selected,one){
  if(!guestStation?.state||survival.roomTransfer)return false;
  const poll=guestStationReply;
  if(poll&&(!poll.poll||poll.view!==guestStation))return false;
  const op=selected>=0?'put':'take';
  const s=op==='put'?survival.slots[selected]:guestStation.state.slots[index];if(!s)return false;
  const stack={...s,count:one?1:s.count},token=stationToken();
  if(!survival.beginRoomTransfer(token,op,selected,stack)){showToast('Free a slot in your inventory first.');return false;}
  // A bare read never moves inventory. Drop its local waiter so a slow refresh
  // cannot swallow the user's click; its sequence cannot settle the newer move.
  if(poll)guestStationReply=null;
  if(!guestStationSend(guestStationPacket(guestStation,op,index,stack,token),{view:guestStation,token,index})){
    survival.completeRoomTransfer(token,null);return false;
  }
  guestStationView.set(guestStation.state,true);return true;
}
function finishGuestStation(result){
  const reply=guestStationReply;guestStationReply=null;
  if(!reply)return;
  if(result?.warpAt&&(reply.personalGo||Math.abs(Date.now()-result.warpTime)<10000)){finishPersonalArrival(result.warpAt,result.until);showToast('Personal warp complete.');}
  else if(reply.personalGo){if(result?.until)saveWarpPrefs({...warpPrefs(),until:result.until});showToast('Return not ready or no safe landing.');}
  if(reply.personalMark){if(result?.marked){saveWarpPrefs({...warpPrefs(),mark:reply.personalMark});showToast('Destination saved for every Warp Coin.');}else showToast('Could not save this destination.');}
  if(reply.personalBed)showToast(result?.bedded?'Bed checkpoint saved.':'No safe space next to this bed.');
  if(reply.token&&result?.unconfirmed){guestStationNext=performance.now()+6000;showToast('The host could not verify the last transfer. Items are still reserved.');}
  if(reply.token&&!result?.pending&&(!reply.recovery||result?.receipt===true)){
    guestSettlement={token:reply.token,result};
    const pending=survival.roomTransfer,target=reply.quick??reply.view;
    if(survival.completeRoomTransfer(reply.token,result)){
      guestSettlement=null;
      if(pending&&!reply.recovery&&(reply.quick||target?.kind==='chest')){
        const amount=result?.spent||-(result?.item?.count??0);
        if(amount)chestFlight(player,target.rev==null?null:platformDemo,target.pos,pending.stack.id,amount,reply.index);
      }
    }
    else showToast('Make room in your inventory to finish the transfer.');
    if(!result?.spent&&!result?.item&&!reply.recovery&&!reply.quick&&!guestQuickChest)showToast('No items moved.');
  }
  const q=guestQuickChest;
  if(q&&(q===reply.quick||q.pending&&q.pending===reply.token)){
    if(result?.station)q.state=result.station;
    if(q.pending===reply.token&&reply.token&&!result?.pending&&!result?.unconfirmed){
      q.pending=null;
      if(Number.isSafeInteger(result?.spent))q.moved+=Math.max(0,result.spent);
    }
    if(!result?.station&&!reply.recovery&&!result?.unconfirmed)endGuestQuickChest('Cannot access that chest.');
  }
  if(guestStation&&guestStation===reply.view){
    if(result?.occupied){closeInventory(true);showToast('Someone is already using this chest.');return;}
    if(!result?.station&&!reply.token){closeInventory(true);showToast('Cannot access that station.');return;}
    if(!guestStation.state&&result?.station&&guestStation.kind==='chest'){
      const v=guestStation.rev==null?null:platformDemo;
      if(guestStation.rev==null||v?.roomRevision===guestStation.rev){
        const get=v?(...p)=>vehicleCellType(v,...p):world.getMeshType;
        startChestLids(chestMembers(...guestStation.pos,get),v);chestMenuSound=true;
      }
    }
    guestStation.state=result?.station??guestStation.state;
    guestStationView.set(guestStation.state,!!survival.roomTransfer);
  }
}
const stationReceiptKey=()=>worldSlotKey('wildgrid-shared-station-receipts-v1');
let stationReceipts=null;
function getStationReceipts(){
  if(!stationReceipts){try{stationReceipts=new Map(JSON.parse(localStorage.getItem(stationReceiptKey())||'[]'));}catch{stationReceipts=new Map();}}
  return stationReceipts;
}
function vesselStationTarget(peer,x,y,z,rev){
  const rig=platformDemo,pos=[x,y,z];
  if(!Number.isSafeInteger(rev)||!rig?.assembled||rig.roomRevision!==rev||
     !pos.every(Number.isSafeInteger)||!roomCoreAccess?.mayDrive(peer.id,rig.markerOrigin))return null;
  const block=rig.blocks.get(platformKey(...pos)),kind=stationItem(block?.id);
  if(kind!=='chest'&&kind!=='furnace')return null;
  const eye=[peer.x,peer.y+(peer.sneaking?1.15:1.48),peer.z];
  const canReach=pose=>{
    const bb=block.bounds??[0,0,0,1,1,1];
    const p=vehicleOrigin(pose,...pos.map((n,i)=>n+(bb[i]+bb[i+3])*.5));
    const delta=p.map((n,i)=>n-eye[i]),d=Math.hypot(...delta);
    if(d<.01||d>7.15)return false;
    const dir=delta.map(n=>n/d),terrain=castBlockRay(d+.03,eye,dir);
    return rayVehicle(pose,eye,dir,Math.min(d+.03,terrain?.distance??Infinity),rayBounds)?.cell===block;
  };
  // Use bounded host-side history for the interpolation delay, not a client transform.
  if(!canReach(rig)&&!(rig.stationPoses??[]).some(p=>performance.now()-p.at<265&&canReach(p)))return null;
  const get=(...p)=>vehicleCellType(rig,...p),cells=kind==='chest'?chestMembers(x,y,z,get):[pos];
  if(!cells.length||kind==='chest'&&cells.some(([a,b,c])=>{
    const above=get(a,b+1,c);return above&&!isChest(above)&&rigCellArt(above).solid;
  }))return null;
  return {kind,keys:cells.map(p=>cargoKey(...p)),cells,rev};
}
function hostStationRequest(peer,v){
  if(v.length!==8&&v.length!==9)return null;
  const [,x,y,z,op,index,stack,token,rev]=v,nonce=typeof token==='string'&&/^[a-f0-9]{32}$/.test(token);
  if(op==='close'&&v.length===8){chestViewers.close(peer.id);peerChestDisplays.delete(peer.id);return {};}
  if(op==='recover'){
    if(!nonce||v.length!==8)return null;
    const record=getStationReceipts().get(token);
    return record?.pending?{receipt:false,unconfirmed:true}:{receipt:true,...(record??{})};
  }
  if(!['read','put','take','quickRead','quickPut'].includes(op))return null;
  let target;
  if(v.length===9){target=vesselStationTarget(peer,x,y,z,rev);if(!target)return null;}
  else{
  if(mode!=='survival'||!validRoomCell(x,y,z))return null;
  const get=world.getMeshType,eye=[peer.x,peer.y+1.48,peer.z],delta=[x+.5-eye[0],y+.5-eye[1],z+.5-eye[2]],distance=Math.hypot(...delta);
  if(!distance||distance>7.15)return null;
  const first=castBlockRay(distance+.5,eye,delta.map(a=>a/distance),(a,b,c)=>{const type=get(a,b,c);return type?{x:a,y:b,z:c,type}:null;});
  if(first?.x!==x||first.y!==y||first.z!==z)return null;
  const kind=stationItem(get(x,y,z));
  if(kind!=='chest'&&kind!=='furnace')return null;
  const cells=kind==='chest'?chestMembers(x,y,z,get):[[x,y,z]];
  if(!cells.length||cells.some(cell=>!roomCoreAccess.can(peer.id,...cell)))return null;
  if(kind==='chest'&&cells.length===1&&solidBlock({type:get(x,y+1,z)})&&!isChest(get(x,y+1,z))&&get(x,y+1,z))return null;
  target={kind,keys:cells.map(cell=>cell.join(',')),cells,rev:null};
  }
  const quick=op==='quickRead'||op==='quickPut';
  if(quick&&target.kind!=='chest')return null;
  if(target.kind==='chest'&&!quick){
    if(op==='read'){
      if(!chestViewers.open(target.keys,peer.id))return {occupied:true};
    }else if(!chestViewers.owns(target.keys,peer.id)||!chestViewers.open(target.keys,peer.id))return {occupied:true};
    peerChestDisplays.set(peer.id,target);
  }
  if(op==='read'||op==='quickRead')return {station:stationState(target,survival,furnaces)};
  if(!nonce||!validItemStack(stack,isKnownItem))return null;
  const records=getStationReceipts();
  if(records.has(token)){
    const record=records.get(token);
    return {...record,...(record.pending?{unconfirmed:true}:{}),station:stationState(target,survival,furnaces)};
  }
  records.set(token,{pending:true});
  while(records.size>2048)records.delete(records.keys().next().value);
  try{localStorage.setItem(stationReceiptKey(),JSON.stringify([...records]));}catch{records.delete(token);return null;}
  const result=exchangeStation(target,survival,furnaces,op,index,stack,isKnownItem)??{};
  records.set(token,result);
  if(target.kind==='chest'&&(result.spent||result.item)){
    chestFlight(peer,target.rev==null?null:platformDemo,target.cells[Math.floor(index/27)]??[x,y,z],stack.id,result.spent||-result.item.count,index);
  }
  if(chestSelection)chestMenu.paint();else if(furnaceSelection)paintFurnace();
  try{localStorage.setItem(stationReceiptKey(),JSON.stringify([...records]));}catch{}
  return {...result,station:stationState(target,survival,furnaces)};
}
function finishSurvivalRoomEdit(n,result){
  if(guestStationReply?.n===n){finishGuestStation(result);return;}
  const edit=pendingSurvivalEdit;if(!edit||edit.n!==n)return;
  pendingSurvivalEdit=null;
  if(edit.action==='collectArrow'){
    if(result?.collectedArrow===true){
      gatherLoot({id:'arrow',count:1},...edit.origin,true);
      foley.play('pickup','arrow',.72);
    }
    return;
  }
  if(edit.reserved&&result?.spent!==true)gatherLoot({id:edit.item,count:1},Math.floor(player.x),Math.floor(player.y),Math.floor(player.z),true);
  const mined=edit.action==='break'&&result?.mined===edit.hit&&typeof result?.mined==='string'?result.mined:null;
  const natural=mined&&result.natural===true,ore=natural&&miningOres.has(mined),log=mined&&saplingForLog(mined),leaf=mined&&saplingForLeaf(mined);
  if(mined===CROPS[2]){
    for(const item of cropHarvest(skill,{clear:true},Math.random,skillBonus).items)gatherLoot(item,...edit.origin,true);
    mastery.gainActivity('farming',12);
  }else if(result?.loot&&isKnownItem(result.loot)&&(edit.action==='break'||edit.action==='mobHit')){
    const duplicate=natural&&(log?woodYield(true)>1:ore?Math.random()<((skill('prospect')?.12:0)+skillBonus('ore')):
      mined==='stone'&&Math.random()<((skill('rubble')?.15:0)+skillBonus('stone')));
    gatherLoot({id:result.loot,count:(result.lootCount??1)*(duplicate?2:1)},...edit.origin,true);
  }
  if(leaf&&edit.item!=='shears')for(const item of foliageLoot(mined,skill,Math.random,skillBonus))gatherLoot(item,...edit.origin,true);
  if(natural){
    if(log||leaf)forestXP(log?4:.5);
    else mastery.gainActivity('mining',ore?9*(skill('survey')?1.3:1):result.wear||geology.has(mined)?2:result.loot&&/sand|shale|gravel|dirt/.test(mined)?1:0);
  }
  if(edit.action==='mobHit'&&(result?.combat===4||result?.combat===22)){
    mastery.gainActivity('combat',result.combat*(skill('veteran')?1.3:1));
    if(result.combat===22&&skill('blood')&&vitals.heal(2))paintLife();
  }
  if(edit.action==='projectile'&&result?.wear===true&&heldStack(edit.hand)?.id===edit.weapon&&heldStack(edit.hand)!==edit.stack){updateSelectedName();return;}
  if(result?.wear===true&&heldStack(edit.hand)===edit.stack){
    const picked=edit.item?.endsWith('_pickaxe');
    const node=edit.action==='mobHit'?'battle_wear':log?'axe_keep':null;
    const saved=(edit.action==='place'&&edit.item==='wooden_hoe'&&Math.random()<((skill('farm_hoe')?.35:0)+skillBonus('hoe')))||
      (mined&&picked&&Math.random()<Math.min(.85,(skill('tempered')?.30:0)+(skill('evertool')?.45:0)+skillBonus('pick')))||avoidWear(node,log?.35:.30);
    const cost=Number(!saved)-(ore&&picked&&skill('ore_mend')?2:0);
    if(cost)wearHeldTool(edit.hand,cost);
  }
  if(!result)showToast('The host did not accept this edit.');
  updateSelectedName();
}
function sendRoomEdit(action){
  if(!currentTarget)return;
  const {x,y,z,previous}=currentTarget;
  const aim=[...targetEye(),...cameraDirection()];
  const item=action==='break'?workingItem():emptyHand?null:selectedItem()||null;
  const packet=[action,x,y,z,previous?[previous.x,previous.y,previous.z]:null,item,player.sneaking===true,aim];
  if(mode!=='survival')return roomWorld.edit(packet);
  if(pendingSurvivalEdit)return false;
  const hit=world.getMeshType(x,y,z),interact=(isDoor(hit)||isToggleFixture(hit))&&!player.sneaking;
  const reserve=action==='place'&&!interact&&(placeableBlock(item)||item==='berry_seed');
  const hand=selectedSlot,stack=heldStack(hand),n=++survivalEditSeq;
  if(reserve&&!spendFromHand(hand,item))return false;
  pendingSurvivalEdit={n,item,action,hand,stack,reserved:reserve,hit,origin:[x,y,z]};
  if(!roomWorld.edit(packet,n)){finishSurvivalRoomEdit(n,null);return false;}
  return true;
}
function canRoomCoreEdit(x,y,z,next){
  return !roomCoreAccess||!roomWorld?.isHost||roomCoreAccess.can(roomEditActor?.id??roomWorld.member,x,y,z,next);
}
function runCoreWarpCommand(line){
  const match=/^\/(?:core\s+)?(tp|tphere)(?:\s+(.+))?$/i.exec(line.trim());
  const result=(text,kind='system')=>[{kind,text}];
  const action=match?.[1].toLowerCase()==='tp'?'go':'bring';
  if(!match||!canCoreWarp(action))return result(action==='bring'?'Bringing a Core here is available in offline Creative only.':'Core warp is available in an offline world.','error');
  const selector=match[2]?.trim().toLocaleLowerCase(),marks=coreRows();
  const found=selector?marks.filter(p=>p.name.toLocaleLowerCase()===selector||p.coreKey===selector):marks;
  if(found.length!==1)return result('Choose a Core in Marks, or use /tp <Core name> or /tphere <Core name>.','error');
  return coreWarp(found[0],action)?result(pendingVehicleJump?'Vehicle jump charging: 10 seconds.':coreWarpNeedsCharge()?'Core warp charging. Stand still for 5 seconds.':'Core teleport complete.'):result('Could not teleport. See the on-screen notice.','error');
}
function runCoreCommand(line){
  const match=/^\/core(?:\s+(add|remove|list))?(?:\s+(.+))?$/i.exec(line.trim());
  const verb=match?.[1]?.toLowerCase()??'list',name=match?.[2]?.trim()??'';
  const reply=(text,kind='system')=>[{kind,text}];
  if(!match||((verb==='list')!==!name)||name.length>48)return reply('Aim at a Core: /core list, /core add <player>, /core remove <player>.','error');
  if(!roomWorld)return reply('Core ownership is available in multiplayer rooms.','error');
  const hit=aimedBlock();
  if(!hit||hit.platform||!vehicleCore(rigRead(hit.x,hit.y,hit.z)))return reply('Aim at a placed Core first.','error');
  const origin=[hit.x,hit.y,hit.z];
  if(roomWorld.isHost)return reply(roomCoreAccess.manage(roomWorld.member,origin,verb,name,roomWorld.members()));
  roomWorld.edit(['coreAccess',...origin,verb,name],mode==='survival'?++survivalEditSeq:undefined);return reply('Core request sent to host.');
}
function verifyRoomEdit(peer,v,notice){
  if(!roomWorld?.isHost)return;
  if(mode==='survival'&&Array.isArray(v)&&v[0]==='collectArrow'){
    const index=projectiles.stuck.findIndex(s=>s.key===v[1]&&s.age>=.35&&canReachArrow(peer,s));
    if(index<0)return null;
    projectiles.stuck.splice(index,1);
    return {collectedArrow:true};
  }
  if(mode==='survival'&&Array.isArray(v)&&v[0]==='projectile')return verifyProjectile(peer,v);
  if(Array.isArray(v)&&v[0]==='wildGesture')return verifyWildGesture(peer,v);
  if(Array.isArray(v)&&v[0]==='station')return hostStationRequest(peer,v);
  if(Array.isArray(v)&&v[0]==='beaconWarp')return hostPersonalWarp(peer,v);
  if(mode==='survival'&&Array.isArray(v)&&v[0]==='mobHit'){
    const [,id,item,aim]=v;
    if(v.length!==4||!Array.isArray(aim)||aim.length!==6||!aim.every(Number.isFinite)||
        Math.hypot(aim[0]-peer.x,aim[2]-peer.z)>1.15||aim[1]-peer.y<.38||aim[1]-peer.y>2.32||Math.abs(Math.hypot(...aim.slice(3))-1)>.03)return null;
    if(item!==null&&(!isKnownItem(item)||roomWorld.equipment.get(peer.id)?.[0]!==item))return null;
    const origin=aim.slice(0,3),dir=aim.slice(3),reach=meleeReach(item),terrain=castBlockRay(reach,origin,dir),hit=mobs.target(origin,dir,terrain?.distance??Infinity,reach);
    if(!hit||hit.mob.id!==id)return null;
    const result=mobs.strike(hit.mob,meleePower(item,false));
    if(result==='cooldown')return null;
    if(result==='down')finishHostile(hit.mob,false);
    return {wear:!!toolLife(item),loot:result==='down'?(hit.mob.day?'wildberry':'coal'):null,combat:result==='down'?22:4};
  }
  if(Array.isArray(v)&&v[0]==='coreAccess'){
    const [,x,y,z,verb,name]=v;
    if(v.length!==6||!validRoomCell(x,y,z)||!['list','add','remove'].includes(verb)||typeof name!=='string'||name.length>48||(verb!=='list'&&!name.trim())||
      Math.hypot(x+.5-peer.x,y+.5-(peer.y+1.5),z+.5-peer.z)>7.5||!vehicleCore(rigRead(x,y,z)))return;
    notice?.(roomCoreAccess.manage(peer.id,[x,y,z],verb,name.trim(),roomWorld.members()));return;
  }
  roomEditActor=peer;
  try{return applyVerifiedRoomEdit(peer,v,notice);}finally{roomEditActor=null;}
}
function applyVerifiedRoomEdit(peer,v,notice){
  if(!roomWorld?.isHost||!Array.isArray(v)||![7,8].includes(v.length)||roomEditKeys.size>=ROOM_EDIT_LIMIT-12)return;
  const [action,x,y,z,dest,item,sneaking,aim]=v;
  if(!validRoomCell(x,y,z)&&!(y===WORLD_FLOOR&&validRoomCell(x,y+1,z))||!['break','place'].includes(action))return;
  const get=(a,b,c)=>world.getMeshType(a,b,c);
  const solid=(a,b,c)=>{const id=get(a,b,c);return !!id&&solidBlock({type:id});};
  const hit=get(x,y,z); if(!hit||hit==='water')return;
  if(!canRoomCoreEdit(x,y,z,action==='break'?null:undefined)){notice?.('This Core protects the area. Ask its owner for access.');return;}
  let struckFace=null,struckContact=null;
  if(v.length===8){
    if(!Array.isArray(aim)||aim.length!==6||!aim.every(Number.isFinite))return;
    const [ex,ey,ez,dx,dy,dz]=aim,length=Math.hypot(dx,dy,dz);
    // Verify the actual clicked face even on a partial block or at a corner.
    // A small tolerance handles movement since the last network snapshot.
    if(Math.hypot(ex-peer.x,ez-peer.z)>1.15||ey-peer.y<.38||ey-peer.y>2.32||Math.abs(length-1)>.03)return;
    const found=castBlockRay(7.06,[ex,ey,ez],[dx/length,dy/length,dz/length],(a,b,c)=>{
      const type=get(a,b,c);return type?{x:a,y:b,z:c,type}:null;
    });
    if(found?.x!==x||found.y!==y||found.z!==z)return;
    struckFace=found.previous;struckContact=found;
    if(action==='place'&&!((isDoor(hit)||isToggleFixture(hit))&&sneaking!==true)&&!isReplaceableCover(hit)&&!mergeSlab(item,hit,found.normal)){
      if(!struckFace||!Array.isArray(dest)||dest[0]!==struckFace.x||dest[1]!==struckFace.y||dest[2]!==struckFace.z)return;
    }
  }else{
  const eye=[peer.x,peer.y+1.47,peer.z],dx=x+.5-eye[0],dy=y+.5-eye[1],dz=z+.5-eye[2];
  const d=Math.hypot(dx,dy,dz);if(d>7.45)return;
  // The host checks the confirmed position, not an eye origin supplied with the edit.
  for(let t=.2;t<d-.72;t+=.24){
    const f=t/d,bx=Math.floor(eye[0]+dx*f),by=Math.floor(eye[1]+dy*f),bz=Math.floor(eye[2]+dz*f);
    if(bx===x&&by===y&&bz===z)break;
    if(solid(bx,by,bz))return;
  }
  }
  if(action==='break'){
    if(hit==='bedrock'||y===WORLD_FLOOR)return;
    if(hit==='sea_kelp'){breakKelpColumn(x,y,z,struckFace);return;}
    const link=isBed(hit)?bedPair(x,y,z,hit,get):isRepairBench(hit)?repairBenchPair(x,y,z,hit,get):doorLink(x,y,z,hit,get);
    if(link?.partner&&!canRoomCoreEdit(...link.partner,null))return;
    const survivalRule=mode==='survival'?miningRule(inventoryBlock(hit),item??''):null;
    if(stationLoot(hit,[x,y,z].join(',')).length||survivalRule&&(survivalRule.blocked||isPuzzleBlock(hit)))return;
    const natural=!world.getEdit(x,y,z)||forestry.isManaged(x,y,z);
    if(!setEditedBlock(x,y,z,null))return;
    if(!struckFace&&Array.isArray(dest)&&dest.length===3&&validRoomCell(...dest)&&Math.abs(dest[0]-x)+Math.abs(dest[1]-y)+Math.abs(dest[2]-z)===1)
      struckFace={x:dest[0],y:dest[1],z:dest[2]};
    playRoomableBreak(x,y,z,hit,struckFace);
    if(link?.partner)setEditedBlock(...link.partner,null);
    if(survivalRule){
      if(stationItem(hit)==='furnace')furnaces.remove([x,y,z].join(','));
      if(CROPS.includes(hit))farm.remove(x,y,z);
      return {lootCount:buildingShape(hit)?.half==='double'?2:1,loot:survivalRule.drop??(hit===CROPS[2]?'wildberry':CROPS.includes(hit)?'berry_seed':null),wear:!!survivalRule.wear,mined:hit,natural};
    }
    return;
  }
  const occupied=(a,b,c,type)=>{
    const bound=type&&worldFurnitureBounds(type),[lx,ly,lz,hx,hy,hz]=bound||[0,0,0,1,1,1];
    return [player,...roomWorld.avatars.values()].some(p=>a+hx>p.x-.28&&a+lx<p.x+.28&&
      c+hz>p.z-.28&&c+lz<p.z+.28&&b+hy>p.y+.02&&b+ly<p.y+(p.sneaking?SNEAK_HEIGHT:PLAYER_HEIGHT));
  };
  if(isToggleFixture(hit)&&sneaking!==true)return changeBuildingFixture(x,y,z,hit)?{spent:false}:null;
  if(isDoor(hit)&&sneaking!==true){
    return changeDoor(x,y,z,hit,false)?{spent:false}:null;
  }
  if(item==='wooden_hoe'&&(hit==='grass'||hit==='dirt')&&!get(x,y+1,z)){return setEditedBlock(x,y,z,'tilled_soil')?{spent:false,wear:true}:null;}
  if(item==='berry_seed'&&hit==='tilled_soil'&&validRoomCell(x,y+1,z)&&!get(x,y+1,z)){
    if(mode==='survival'&&(!canRoomCoreEdit(x,y+1,z)||!farm.plant(x,y+1,z,dayClock.growthSeconds)))return null;
    if(setEditedBlock(x,y+1,z,CROPS[0]))return {spent:true};
    if(mode==='survival')farm.remove(x,y+1,z);return null;
  }
  const material=BLOCK_BY_ID.get(item);
  if(!material||material.internal||item==='bedrock'||mode==='survival'&&!placeableBlock(item))return;
  const combined=mergeSlab(item,hit,struckContact?.normal);
  if(combined){
    return !occupied(x,y,z,combined)&&setEditedBlock(x,y,z,combined)?{spent:true}:null;
  }
  const overCover=isReplaceableCover(hit);
  if(!overCover&&(!Array.isArray(dest)||dest.length!==3||!validRoomCell(...dest)||Math.abs(dest[0]-x)+Math.abs(dest[1]-y)+Math.abs(dest[2]-z)!==1))return;
  const [a,b,c]=overCover?[x,y,z]:dest;
  if(!canRoomCoreEdit(a,b,c)){notice?.('This Core protects the build spot.');return;}
  const existing=get(a,b,c);
  const clear=(i,j,k)=>canRoomCoreEdit(i,j,k)&&validRoomCell(i,j,k)&&!occupied(i,j,k)&&(!get(i,j,k)||isReplaceableCover(get(i,j,k)));
  const ground=(i,j,k)=>solid(i,j-1,k)&&!BLOCK_BY_ID.get(get(i,j-1,k))?.partial;
  if(isDoorItem(item)||item===BED_ITEM||item===REPAIR_BENCH){
    const rows=isDoorItem(item)?(ground(a,b,c)&&doorPlacement(a,b,c,peer.yaw,clear,item)):
      (item===REPAIR_BENCH?repairBenchPlacement:bedPlacement)(a,b,c,peer.yaw,(i,j,k)=>clear(i,j,k)&&ground(i,j,k));
    if(rows?.every(row=>canRoomCoreEdit(...row))&&rows.every(r=>setEditedBlock(...r)))return {spent:true};
  }else{
    const yaw=rigPart(item)===RIG_WHEEL&&aim&&Math.hypot(aim[3],aim[5])>.0001?Math.atan2(aim[3],-aim[5]):peer.yaw;
    const rows=placedBlockRows(a,b,c,item,yaw,sneaking===true,[x,y,z],struckContact);if(!rows.length)return;const block=rows[0][3];
    const existingShape=buildingShape(existing),placedShape=buildingShape(block);
    const merge=existingShape?.kind==='slab'&&existingShape.half!=='double'&&placedShape?.kind==='slab'&&placedShape.half==='double'&&existingShape.base===placedShape.base;
    const replaceable=!existing||existing==='water'||isReplaceableCover(existing)||merge;
    if(replaceable&&(material.plant||item==='water'||!occupied(a,b,c,block))&&(!(material.plant||item==='torch')||ground(a,b,c))&&
      (!Object.hasOwn(FORESTRY_SAPLINGS,item)||canPlantSapling(get(a,b-1,c)))){
      if(rows.every(row=>canRoomCoreEdit(...row))&&rows.every(row=>setEditedBlock(...row))){
        if(vehicleCore(block))notice?.('You now own this Core.');
        return {spent:true};
      }
    }
  }
}
function paintGameMenu(online){
  document.querySelector('#pause-multiplayer').textContent='World Options';
  document.querySelector('#pause-status').textContent=online?' MULTIPLAYER LIVE':' GAME PAUSED';
  document.querySelector('#pause-description').hidden=!online;
}
const roomRoster=bindRoomRoster(()=>roomWorld,{
  open(){pressed.clear();stopMining();cancelThrow();if(pointerLocked)document.exitPointerLock();},
  close(reason){if(reason!=='disconnect'&&roomWorld&&ui.pause.hidden)canvas.focus({preventScroll:true});}
});
function activateRoom(room){
  titleEcho.reset();
  chestViewers.clear();clearStationDisplays();roomWorld=room;
  if(roomRigPending&&!room.isHost){receiveRoomRig(roomRigPending);roomRigPending=null;}
  roomCoreAccess=room.isHost?createCoreAccess({host:{id:room.member,name:room.name},read:rigRead,cores:world.serialize(),pointOnly:true,saved:readCoreOwners(),onChange:saveCoreOwners}):null;
  syncRoomAppearance();document.documentElement.classList.add('room-playing');
  document.querySelector('#return-title').textContent='Leave Room & Return';
  paintGameMenu(true);
  document.querySelector('#room-exit-note').hidden=true;
  roomRoster.show(true);
}
function installRoomLobby(){
  let roomMotionTimer=0;
  bindRoomLobby({
    current:()=>roomConnection,active:()=>started,
    hostConfig:()=>{
      if(!started||roomWorld||debugFlight||inRoomSave())throw Error('Open a Creative or Survival save before hosting.');
      if(platformDemo)throw Error('Remove the test vehicle with /platform off before hosting.');
      if(world.serialize().length>ROOM_EDIT_LIMIT-12||worldAnchors.length>ROOM_EDIT_LIMIT)throw Error('This save exceeds the online edited-block limit.');
      return {name:activeWorld?.name??('Original '+mode+' world'),choice:activeWorld,mode};
    },
    vehicleLayout:roomRigLayout,vehicleArrival:(id,rev)=>roomRigArrival?.rev===rev?roomRigArrival.landings.get(id):undefined,vehicleLanding:(id,rev)=>roomRigLanding?.rev===rev?roomRigLanding.landings.get(id):undefined,getVehicleMotion:roomRigMotion,vehicleDelta:()=>platformDemo?.roomDelta,applyVehicleDelta:receiveRoomHullEdit,applyVehicle:receiveRoomRig,vehicleMotion:receiveRoomRigMotion,
    vehicleWarpCue:observeVehicleWarp,vehicleAction:roomRigCommand,vehicleInput:readRemoteRigInput,getVehicleInput:roomRigInput,
    coreMarks:rows=>{remoteOwnedCores=rows;},stationDisplays:receiveStationDisplays,craftDisplay:rememberCraftDisplay,
    coreIdentity:(id,token)=>roomCoreAccess?.bind(id,token),
    releaseCoreIdentity:id=>{chestViewers.close(id);peerChestDisplays.delete(id);peerCraftDisplays.delete(id);roomCoreAccess?.release(id);if(platformDemo?.netPilot?.id===id){platformDemo.netPilot=null;brakeVehicle(platformDemo);}},
    worldConfig:()=>({seed:profile.seed??null,generation:profile.generation,anchors:worldAnchors,mode,worldKey:hostedWorldKey}),
    canHost:(config)=>started&&mode===config.mode&&!roomWorld&&!platformDemo&&activeWorld===config.choice,
    set:room=>{roomConnection=room;},
    start:(room,initial)=>{
      if(room.isHost){
        if(!started||inRoomSave()){room.close('Open a saved world first.');return;}
        try{hostedWorldKey=sharedSaveId();stationReceipts=null;}catch{room.close('Browser storage is not available for Survival co-op.');return;}
        for(const [x,y,z] of world.serialize())roomEditKeys.add([x,y,z].join(','));
        activateRoom(room);
      }else{
        if(started){room.close('Return to title before joining.');return;}
        if(avatarDialog.open)closeAvatarMenu();
        startWorld(initial?.mode??'creative','',room,initial);
      }
      let roomSimulationAt=performance.now(),coreSyncAt=0,stationDisplayAt=0;
      roomMotionTimer=setInterval(()=>{
        if(!roomWorld)return;
        const now=performance.now();
        if(roomWorld.isHost&&mode==='survival'){const elapsed=Math.min(2,Math.max(0,(now-roomSimulationAt)/1000));dayClock.step(elapsed);furnaces.step(elapsed);stepNightMobs(Math.min(.1,elapsed));}
        if(roomWorld.isHost){
          projectiles.step((now-roomSimulationAt)/1000);
          if(mode==='creative'&&platformDemo?.roomRevision)furnaces.step(Math.min(2,Math.max(0,(now-roomSimulationAt)/1000)));
          if(document.hidden&&(platformDemo?.netPilot||platformDemo?.arrivalDrop||platformDemo?.dockAlign)){
            const v=platformDemo;
            keepUnattendedVehicleChunks(chunkCoord(player.x),chunkCoord(player.z),renderRadius());
            const dt=Math.min(.08,Math.max(0,(now-roomSimulationAt)/1000)),steps=Math.max(1,Math.ceil(dt/.023));
            for(let j=0;j<steps;j++)updateRig(v,dt/steps,false);
          }
          const rig=platformDemo;
          if(rig?.roomRevision){
            const poses=rig.stationPoses??=[];
            const {x,y,z,yaw,pitch,roll,core,marine,divePitch,blocks,extent}=rig;
            poses.push({x,y,z,yaw,pitch,roll,core,marine,divePitch,blocks,extent,at:now});
            while(poses.length>5)poses.shift();
          }
          if(now>=coreSyncAt){coreSyncAt=now+725;roomWorld.sendCoreMarks(id=>roomCoreAccess?.owned(id)??[]);}
          wildlifeParty=[...roomWorld.avatars.values()].filter(p=>now-p.at<1700).slice(0,roomWorld.capacity-1);
          if(drawWildlife){const primary=isDead()?wildlifeParty[0]:player,others=isDead()?wildlifeParty.slice(1):wildlifeParty;
            if(primary)wildlife.tick(Math.min(.1,Math.max(0,(now-roomSimulationAt)/1000)),primary,WILD_PER_PLAYER,WILD_RADIUS,others);}
        }
        if(document.hidden&&roomWorld.isHost&&pendingVehicleJump)stepVehicleJump(now);
        roomSimulationAt=now;
        roomWorld.setEquipment(selectedVisual(),offhandItem());
        roomWorld.tick(performance.now(),player);
        tickGuestStation(performance.now());
        if(now>=stationDisplayAt){stationDisplayAt=now+180;tickStationDisplays(now);}
      },65);
    },
    close:()=>{
      clearInterval(roomMotionTimer);roomMotionTimer=0;roomConnection=null;
      if(worldLoad?.room){worldLoad=null;loadScreen.hide();}
      if(roomWorld){
        if(sharedUpload(sharedLibraryModel))sharedLibraryModel=null;
        closeSkills(false);saveGuestProgress();closeGuestStation();guestStationReply=null;guestSettlement=null;guestQuickChest=null;guestStationNext=0;chestViewers.clear();clearStationDisplays();
        if(!roomWorld.isHost&&platformDemo?.roomRevision)platformDemo=null;
        roomRoster.show(false);
        roomRigPending=null;roomWorld=null;roomCoreAccess=null;remoteOwnedCores=[];wildlifeParty=[];hostedWorldKey=null;pendingSurvivalEdit=null;remoteAvatars?.clear();roomEditKeys.clear();document.documentElement.classList.remove('room-playing');
        document.querySelector('#return-title').textContent='Save & Return to Title';
        paintGameMenu(false);
        const leavingGuestWorld=inRoomSave();
        returnToTitle();gameChat?.reset();closeInventory(false);
        if(roomNameLayer)roomNameLayer.hidden=true;
        if(leavingGuestWorld)roomStore.clear();
            document.querySelector('#room-exit-note').hidden=false;
        closeAvatarMenu();resumeAfterAnimation=false;closeAnimationMenu();
      }
    },
    snapshot:()=>world.serialize(),
    apply:rows=>{
      const job=worldLoad;
      if(job?.room&&!roomWorld){
        // The data channel can deliver edits while the loading card gets its first paint.
        for(const row of rows)if(Array.isArray(row)&&row.length===4&&validRoomCell(...row.slice(0,3))&&job.pendingEdits.size<ROOM_EDIT_LIMIT)
          job.pendingEdits.set(row.slice(0,3).join(','),row);
        return;
      }
      applyRoomRows(rows);
    },
    debris:v=>{if(Array.isArray(v)&&(v.length===5||v.length===6&&v[5]===true))renderBlockBreak(...v);},
    requestEdit:verifyRoomEdit,editResult:finishSurvivalRoomEdit,
    wildlifeSnapshot:packRoomWildlife,roomWildlife:updateRoomWildlife,
    nightSnapshot:()=>mode==='survival'?packNightMobs():undefined,
    combatSnapshot:packProjectiles,combatShots:receiveProjectiles,
    nightMobs:updateRemoteNight,
    projectileHit:v=>{
      if(!roomWorld||roomWorld.isHost||mode!=='survival'||!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite)||v[0]<1||v[0]>9||Math.hypot(v[1],v[2])>1.001)return;
      hurtSurvival(v[0],'projectile',{x:player.x+v[1],y:player.y,z:player.z+v[2]});
    },
    nightHit:v=>{if(roomWorld&&!roomWorld.isHost&&mode==='survival'&&Array.isArray(v)&&(v.length===4||v.length===5&&v[4]===1)&&v.every(Number.isFinite)&&v[0]===1)hurtSurvival(v[0],v[4]===1?'brambleback':'gloamling',{x:v[1],y:v[2],z:v[3]});},
    roomClock:()=>mode==='survival'?{solar:skyClockToLegacy(dayClock.seconds),growth:dayClock.growthSeconds}:undefined,
    clock:(solar,growth)=>{if(roomWorld&&!roomWorld.isHost&&mode==='survival')dayClock.syncRoomTime(solar,growth);},
    notice:text=>{gameChat?.receiveChat({author:'Core',text});showToast(text);},
    modelsChanged:()=>{if(avatarDialog.open)void refreshRoomModelPicker();},
    modelRemoved:(room,model)=>{
      if(roomWorld!==room||sharedLibraryModel!==model)return;
      restoreDefaultAppearance({cancelLoad:false,forget:false});
      if(avatarDialog.open)void refreshRoomModelPicker();
      showToast("Shared model was removed. Default appearance restored.");
    },
    isKnownItem,
    chat:message=>gameChat?.receiveChat(message),waypoints:()=>worldMap?.refreshShared(),
  });
}
async function boot() {
  loadScreen.step(5,'Starting Wildgrid','Checking the browser and saved worlds.');
  if (!gl) {
    ui.sourceStatus.classList.add('error');
    ui.sourceStatus.querySelector('span:last-child').textContent = 'WebGL is unavailable in this browser.';
    ui.enter.disabled = true;document.querySelector('#survival-enter-button').disabled=true;
    loadScreen.fail('WebGL is unavailable. Enable hardware acceleration or try a browser with WebGL support.');
    return;
  }
  try{ensureHeightSchema(localStorage);}catch(error){
    ui.sourceStatus.classList.add('error');
    ui.sourceStatus.querySelector('span:last-child').textContent='World upgrade could not save safely. Export a backup before clearing space.';
    ui.enter.disabled=true;document.querySelector('#survival-enter-button').disabled=true;
    bindWorldBackups();
    console.warn('World height migration stopped',error);
    loadScreen.fail('The save upgrade could not finish. Export a backup before clearing browser storage.','Open backup menu',()=>loadScreen.hide());return;
  }
  // Inventory was first constructed before boot had migrated chest coordinates.
  survival=newInventory();
  lightingEnabled=gameOptions.values.lighting;
  installControls();
  loadHotbar();
  let info = { sourceAvailable: false };
  const sourceCheck=fetch('./assets/stone.png?v=wildgrid-art1',{signal:AbortSignal.timeout(4000)}).then(response=>{info.sourceAvailable=response.ok;}).catch(()=>{});
  loadScreen.step(15,'Preparing the graphics engine','Compiling shaders and initializing the game renderer.');
  await paintLoading();
  // Start asset I/O before the synchronous shader setup. Promise callbacks
  // that upload textures cannot run until that setup has finished.
  const atlasReady=createAtlas();
  const defaultAvatar=loadVanillaHand(gl).then(hand=>{vanillaHand=hand;}).catch(error=>console.warn('Default hand unavailable:',error));
  const graphics=Promise.resolve().then(()=>{
    initPrograms();
    loadScreen.step(35,'Loading textures and models','Preparing block textures, item art, creatures and the player skin.');
    return refreshMobArt();
  });
  await Promise.all([atlasReady,defaultAvatar,graphics,sourceCheck]);
  watchArt(()=>void refreshArtOverrides());
  loadScreen.step(65,'Restoring your appearance','Preparing the selected skin or CPM model if one is saved.');
  await paintLoading();
  await restoreSavedAppearance();
  loadScreen.step(82,'Preparing the title screen','Creating the world preview and setting up the game menu.');
  await paintLoading();
  prepareTitlePanorama();
  rebuildNearbyChunks(4);
  roomNameLayer=document.querySelector('#room-nametags');
  remoteAvatars=createRemoteAvatars(gl,roomNameLayer);
  installRoomLobby();
  drawScene(0);
  loadScreen.step(100,'Ready to play','Opening the game menu.');
  await paintLoading();
  loadScreen.hide();
  showVersionStatus(info);
  ui.enter.disabled=false;document.querySelector('#survival-enter-button').disabled=false;
  requestAnimationFrame(frame);
  // Optional presets needn't delay the menu or the selected skin.

}

boot().catch((error) => {
  console.error(error);
  ui.sourcePill.classList.add('error');
  ui.sourcePill.querySelector('span').textContent = 'WEBGL STARTUP ERROR';
  ui.sourceStatus.classList.add('error');
  ui.sourceStatus.querySelector('span:last-child').textContent = error?.message || 'Could not initialize the prototype.';
  ui.enter.disabled = true;
  loadScreen.fail('Game files or graphics could not be initialized. Retry to start again.');
});

















