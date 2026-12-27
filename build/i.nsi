Unicode true
!include MUI2.nsh
!include FileFunc.nsh
Name "Meserio"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Meserio"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define K "Software\Microsoft\Windows\CurrentVersion\Uninstall\Meserio"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Meserio.exe"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_PAGE_CUSTOMFUNCTION_PRE skipend
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "Romanian"
!insertmacro MUI_LANGUAGE "Dutch"
!insertmacro MUI_LANGUAGE "French"
!insertmacro MUI_LANGUAGE "German"
!insertmacro MUI_LANGUAGE "Spanish"
!insertmacro MUI_LANGUAGE "Italian"
!insertmacro MUI_LANGUAGE "Portuguese"
VIProductVersion "${VER}.0"
VIAddVersionKey /LANG=1033 "ProductName" "Meserio"
VIAddVersionKey /LANG=1033 "FileDescription" "Meserio Setup"
VIAddVersionKey /LANG=1033 "FileVersion" "${VER}"
VIAddVersionKey /LANG=1033 "LegalCopyright" "David Pomparau"
!macro STOPAPP
  nsExec::Exec 'taskkill /IM Meserio.exe /IM TaskBoard.exe'
  Pop $0
  Sleep 1200
  nsExec::Exec 'taskkill /F /IM Meserio.exe /IM TaskBoard.exe'
  Pop $0
  Sleep 400
!macroend
Var UPD
Function .onInit
  StrCpy $UPD "0"
  ${GetParameters} $0
  ClearErrors
  ${GetOptions} $0 "/UPD" $1
  IfErrors +3
  StrCpy $UPD "1"
  SetAutoClose true
FunctionEnd
Function skipend
  StrCmp $UPD "1" 0 +2
  Abort
FunctionEnd
Function .onInstSuccess
  StrCmp $UPD "1" 0 +2
  Exec '"$INSTDIR\Meserio.exe"'
FunctionEnd
Section
  !insertmacro STOPAPP
  ; the app was called TaskBoard before 1.5: remove the old program, keep the data
  RMDir /r "$LOCALAPPDATA\Programs\TaskBoard"
  Delete "$SMPROGRAMS\TaskBoard.lnk"
  Delete "$DESKTOP\TaskBoard.lnk"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TaskBoard"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.davidpomparau.taskboard"
  RMDir /r "$INSTDIR\resources"
  SetOutPath "$INSTDIR"
  File /r "..\w\*"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\Meserio.lnk" "$INSTDIR\Meserio.exe"
  CreateShortcut "$DESKTOP\Meserio.lnk" "$INSTDIR\Meserio.exe"
  WriteRegStr HKCU "${K}" "DisplayName" "Meserio"
  WriteRegStr HKCU "${K}" "DisplayVersion" "${VER}"
  WriteRegStr HKCU "${K}" "Publisher" "David Pomparau"
  WriteRegStr HKCU "${K}" "DisplayIcon" "$INSTDIR\Meserio.exe"
  WriteRegStr HKCU "${K}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  WriteRegDWORD HKCU "${K}" "EstimatedSize" $0
  WriteRegDWORD HKCU "${K}" "NoModify" 1
  WriteRegDWORD HKCU "${K}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  !insertmacro STOPAPP
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Meserio.lnk"
  Delete "$DESKTOP\Meserio.lnk"
  DeleteRegKey HKCU "${K}"
  DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "com.davidpomparau.meserio"
SectionEnd
