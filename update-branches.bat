@echo off
REM Switch to main and update it
git checkout main
git pull origin main

REM Loop through all local branches except main
for /f "tokens=*" %%b in ('git branch --format="%%(refname:short)"') do (
    if NOT "%%b"=="main" (
        echo Merging main into %%b...
        git checkout %%b
        git merge main
        git push origin %%b
    )
)

REM Switch back to main
git checkout main
